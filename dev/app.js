// Adapted from the Python Orders interface © 2024 Alan Bits.
const {request, call, followTheme} = window.orderdeskBridge
const base = new URL(location.href).origin
const tracking = id => base + '/ext/orderdesk/' + encodeURIComponent(id)
const formatBalance = amount =>
  new Intl.NumberFormat(undefined, {maximumFractionDigits: 3}).format(
    amount / 1000
  ) + ' sats'
const formatDate = date => new Date(date).toLocaleString()
const formatFiatAmount = (amount, currency) =>
  amount != null && currency
    ? new Intl.NumberFormat(undefined, {style: 'currency', currency}).format(
        amount
      )
    : ''
const error = e =>
  Quasar.Notify.create({
    type: 'negative',
    message: e.message || 'Request failed.'
  })
const success = message => Quasar.Notify.create({type: 'positive', message})
async function qrPng(value) {
  const root = document.createElement('div')
  try {
    Vue.render(
      Vue.h(QrcodeVue.QrcodeCanvas, {value, size: 640, margin: 4, level: 'Q'}),
      root
    )
    await Vue.nextTick()
    return root.querySelector('canvas').toDataURL('image/png')
  } finally {
    Vue.render(null, root)
  }
}

// Vue interpolation creates text nodes for every value supplied by an order.
function printOrderDocument(render, order, qr) {
  const root = document.createElement('div')
  try {
    const setup = () => ({
      order,
      qr,
      formatDate,
      formatBalance,
      formatFiatAmount
    })
    Vue.render(Vue.h({render, setup}), root)
    return request({action: 'ui.print_document', html: root.innerHTML})
  } finally {
    Vue.render(null, root)
  }
}

async function label(order) {
  return printOrderDocument(labelView, order, await qrPng(tracking(order.id)))
}
const admin = {
  render: adminView,
  props: {initialCheckout: {type: String, default: ''}},
  data: function () {
    return {
      settingsFormDialog: {
        show: false,
        data: {}
      },
      currencyOptions: [],

      channels: ['email', 'telegram', 'nostr'].map(value => ({
        value,
        label: value[0].toUpperCase() + value.slice(1)
      })),
      wallets: [],
      wallet: null,
      importId: this.initialCheckout,
      importing: false,
      recovery: null,
      recovering: false,
      requestId: 0,
      ordersList: [],
      ordersTable: {
        search: '',
        loading: false,
        columns: [
          {
            name: 'source',
            align: 'left',
            label: 'Source',
            field: 'source',
            sortable: true
          },
          {
            name: 'tpos_name',
            align: 'left',
            label: 'TPoS',
            field: 'tpos_name',
            sortable: true
          },
          {
            name: 'amount_msat',
            align: 'left',
            label: 'Amount',
            field: 'amount_msat',
            sortable: true
          },
          {
            name: 'email',
            align: 'left',
            label: 'Email',
            field: 'email',
            sortable: true
          },
          {
            name: 'address',
            align: 'left',
            label: 'Address',
            field: 'address',
            sortable: true
          },
          {
            name: 'paid',
            align: 'left',
            label: 'Paid',
            field: 'paid',
            sortable: true
          },
          {
            name: 'shipped',
            align: 'left',
            label: 'Shipped',
            field: 'shipped',
            sortable: true
          },
          {
            name: 'created_at',
            align: 'left',
            label: 'Created',
            field: 'created_at',
            sortable: true
          },
          {name: 'id', align: 'left', label: 'ID', field: 'id', sortable: true}
        ],
        pagination: {
          sortBy: 'created_at',
          rowsPerPage: 10,
          page: 1,
          descending: true,
          rowsNumber: 10
        }
      }
    }
  },
  watch: {
    'ordersTable.search'() {
      this.ordersTable.pagination.page = 1
      this.getOrders()
    }
  },
  methods: {
    formatBalance,
    dateFromNow(date) {
      const seconds = (Date.parse(date) - Date.now()) / 1000
      const [unit, size] =
        Math.abs(seconds) > 86400
          ? ['day', 86400]
          : Math.abs(seconds) > 3600
            ? ['hour', 3600]
            : Math.abs(seconds) > 60
              ? ['minute', 60]
              : ['second', 1]
      return new Intl.RelativeTimeFormat('en').format(
        Math.round(seconds / size),
        unit
      )
    },
    track(id) {
      return request({action: 'navigation.open_new_tab', url: tracking(id)})
    },
    async label(id) {
      const [settings, order] = await Promise.all([
        call('/settings'),
        call('/orders/' + id)
      ])
      return label({...settings, ...order})
    },
    async importPos() {
      if (this.importing || !this.importId.trim()) return
      this.importing = true
      try {
        const sale = await call('/orders/pos', 'POST', {checkout_id: this.importId.trim()})
        this.importId = ''
        this.ordersTable.pagination.page = 1
        await this.getOrders()
        success('Verified POS receipt for order ' + sale.id)
      } finally {
        this.importing = false
      }
    },
    async recover(row) {
      this.wallets = await call('/wallets')
      this.recovery = {id: row.id, terminal: row.tpos_id, wallet: null, confirmed: false}
    },
    async checkPayment() {
      const current = this.recovery
      if (this.recovering || !current?.wallet || (current.terminal && !current.confirmed)) return
      this.recovering = true
      try {
        const result = await call('/orders/' + current.id + '/recover', 'POST', {
          wallet_id: current.wallet,
          terminal_id: current.terminal || undefined
        })
        if (!result.paid) throw new Error('Payment could not be verified.')
        this.recovery = null
        await this.getOrders()
        success('Incoming payment verified')
      } finally {
        this.recovering = false
      }
    },
    async watch() {
      const result = await request({
        action: 'permissions.request_wallet_payment_watch',
        grant: {wallet_id: this.wallet}
      })
      if (result.approved) success('Wallet watch enabled')
    },
    async showSettingsDataForm() {
      const [settings, currencies, wallets] = await Promise.all([
        call('/settings'),
        call('/currencies'),
        call('/wallets')
      ])
      this.wallets = wallets
      this.currencyOptions = currencies
      this.settingsFormDialog.data = settings
      this.settingsFormDialog.show = true
    },
    async updateSettings() {
      await call('/settings', 'PUT', {
        ...this.settingsFormDialog.data,
        tracking_origin: base.startsWith('https://') ? base : ''
      })
      this.settingsFormDialog.show = false
      success('Settings updated')
    },
    async getOrders(props) {
      if (props?.pagination) this.ordersTable.pagination = props.pagination
      const {sortBy, descending, page, rowsPerPage} =
        this.ordersTable.pagination
      const params = new URLSearchParams({
        sortby: sortBy || 'created_at',
        direction: descending ? 'desc' : 'asc',
        limit: rowsPerPage,
        offset: (page - 1) * rowsPerPage,
        search: this.ordersTable.search
      })
      const n = ++this.requestId
      this.ordersTable.loading = true
      try {
        const {data, total} = await call('/orders/paginated?' + params)
        if (n === this.requestId) {
          this.ordersList = data
          this.ordersTable.pagination.rowsNumber = total
        }
      } finally {
        if (n === this.requestId) this.ordersTable.loading = false
      }
    },
    deleteOrders(id) {
      Quasar.Dialog.create({message: 'Delete this order?', cancel: true}).onOk(
        async () => {
          try {
            await call('/orders/' + id, 'DELETE')
            if (
              this.ordersList.length === 1 &&
              this.ordersTable.pagination.page > 1
            )
              this.ordersTable.pagination.page--
            await this.getOrders()
          } catch (e) {
            error(e)
          }
        }
      )
    },
    async toggleShipped(row) {
      await call('/orders/' + row.id + '/shipping', 'PUT', {
        shipped: !row.shipped
      })
      await this.getOrders()
    },
    exportOrdersCSV() {
      const columns = this.ordersTable.columns
      return request({
        action: 'ui.download_csv',
        filename: 'orders_' + new Date().toISOString().slice(0, 10) + '.csv',
        columns: columns.map(c => c.label),
        rows: this.ordersList.map(row =>
          columns.map(c => String(row[c.field] ?? ''))
        )
      })
    }
  },
  async created() {
    await this.getOrders()
  }
}
function publicPage(context) {
  return {
    render: publicView,
    data: () => ({publicPageData: {}, error: ''}),
    methods: {
      formatBalance,
      formatDate,
      formatFiatAmount,
      printLabel() {
        return label(this.publicPageData)
      },
      printOrder() {
        return printOrderDocument(receiptView, this.publicPageData)
      }
    },
    async created() {
      try {
        this.publicPageData = await call(
          '/orders/' +
            encodeURIComponent(context.routeParams.order_id) +
            '/public'
        )
      } catch {
        this.error = 'Order unavailable.'
      }
    }
  }
}
async function start() {
  const context = await request({action: 'context'})
  const app = Vue.createApp(context.public ? publicPage(context) : admin,
    context.public ? {} : {initialCheckout: context.routeParams?.checkout_id || ''})
  app.use(Quasar, {plugins: {Notify: Quasar.Notify, Dialog: Quasar.Dialog}})
  app.config.errorHandler = error
  await followTheme()
  app.mount('#orderdesk')
}
start().catch(e => {
  document.querySelector('#orderdesk').textContent = e.message
})
