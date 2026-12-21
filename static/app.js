const adminView = (()=>{
const { createElementVNode: _createElementVNode, resolveComponent: _resolveComponent, createVNode: _createVNode, withCtx: _withCtx, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, createTextVNode: _createTextVNode, renderList: _renderList, Fragment: _Fragment, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, withModifiers: _withModifiers, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

const _hoisted_1 = { class: "row q-col-gutter-md dashboard" }
const _hoisted_2 = { class: "col-12 col-md-8 col-lg-7 q-gutter-y-md" }
const _hoisted_3 = { class: "row" }
const _hoisted_4 = { class: "col" }
const _hoisted_5 = { class: "row items-center no-wrap q-mb-md" }
const _hoisted_6 = { class: "col" }
const _hoisted_7 = { class: "col-auto" }
const _hoisted_8 = ["textContent"]
const _hoisted_9 = { key: 0 }
const _hoisted_10 = ["textContent"]
const _hoisted_11 = { key: 1 }
const _hoisted_12 = { key: 2 }
const _hoisted_13 = { key: 3 }
const _hoisted_14 = ["textContent"]
const _hoisted_15 = { key: 4 }
const _hoisted_16 = { key: 5 }
const _hoisted_17 = { class: "col-12 col-md-4 col-lg-5 q-gutter-y-md" }
const _hoisted_18 = { class: "row q-pa-sm items-center" }
const _hoisted_19 = { class: "row q-mt-lg" }

return function render(_ctx, _cache) {
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_expansion_item = _resolveComponent("q-expansion-item")
  const _component_q_select = _resolveComponent("q-select")
  const _component_q_checkbox = _resolveComponent("q-checkbox")
  const _component_q_card_actions = _resolveComponent("q-card-actions")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_th = _resolveComponent("q-th")
  const _component_q_tr = _resolveComponent("q-tr")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_td = _resolveComponent("q-td")
  const _component_q_badge = _resolveComponent("q-badge")
  const _component_q_table = _resolveComponent("q-table")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_option_group = _resolveComponent("q-option-group")
  const _component_q_toggle = _resolveComponent("q-toggle")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createVNode(_component_q_card, { id: "settingsCard" }, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, { class: "" }, {
            default: _withCtx(() => [
              _createElementVNode("div", _hoisted_3, [
                _createElementVNode("div", _hoisted_4, [
                  _cache[0] || (_cache[0] = _createElementVNode("span", { class: "text-h5" }, "Orders", -1 /* CACHED */)),
                  _createVNode(_component_q_btn, {
                    onClick: $event => (_ctx.showSettingsDataForm()),
                    "aria-label": "Settings",
                    unelevated: "",
                    color: "primary",
                    icon: "settings",
                    class: "float-right"
                  }, null, 8 /* PROPS */, ["onClick"])
                ])
              ])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      }),
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_expansion_item, {
            icon: "point_of_sale",
            label: "Import paid POS receipt",
            "default-opened": !!_ctx.initialCheckout
          }, {
            default: _withCtx(() => [
              _createVNode(_component_q_card_section, null, {
                default: _withCtx(() => [
                  _cache[1] || (_cache[1] = _createElementVNode("p", null, "Check the sale in POS first. Import reads the payment and items from your POS account. Repeating an import returns the same order.", -1 /* CACHED */)),
                  _createVNode(_component_q_input, {
                    outlined: "",
                    dense: "",
                    modelValue: _ctx.importId,
                    "onUpdate:modelValue": $event => ((_ctx.importId) = $event),
                    label: "POS checkout ID",
                    maxlength: "64"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                  _createVNode(_component_q_btn, {
                    class: "q-mt-sm",
                    color: "primary",
                    label: "Verify and import",
                    disable: !_ctx.importId.trim(),
                    loading: _ctx.importing,
                    onClick: _ctx.importPos
                  }, null, 8 /* PROPS */, ["disable", "loading", "onClick"])
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          }, 8 /* PROPS */, ["default-opened"])
        ]),
        _: 1 /* STABLE */
      }),
      _createVNode(_component_q_dialog, {
        "model-value": !!_ctx.recovery,
        persistent: ""
      }, {
        default: _withCtx(() => [
          (_ctx.recovery)
            ? (_openBlock(), _createBlock(_component_q_card, {
                key: 0,
                style: {"max-width":"420px"}
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_card_section, null, {
                    default: _withCtx(() => [
                      _cache[2] || (_cache[2] = _createElementVNode("div", { class: "text-h6" }, "Recover Lightning payment", -1 /* CACHED */)),
                      _cache[3] || (_cache[3] = _createElementVNode("p", null, "Refresh the original invoice and verify the incoming amount, payment hash and source in this wallet.", -1 /* CACHED */)),
                      _createVNode(_component_q_select, {
                        filled: "",
                        dense: "",
                        modelValue: _ctx.recovery.wallet,
                        "onUpdate:modelValue": $event => ((_ctx.recovery.wallet) = $event),
                        options: _ctx.wallets,
                        label: "Receiving wallet",
                        "emit-value": "",
                        "map-options": ""
                      }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                      (_ctx.recovery.terminal)
                        ? (_openBlock(), _createBlock(_component_q_checkbox, {
                            key: 0,
                            modelValue: _ctx.recovery.confirmed,
                            "onUpdate:modelValue": $event => ((_ctx.recovery.confirmed) = $event),
                            label: 'I checked terminal ' + _ctx.recovery.terminal + ' in TPoS. Wallet history cannot confirm the terminal ID.'
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "label"]))
                        : _createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _createVNode(_component_q_card_actions, { align: "right" }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_btn, {
                        flat: "",
                        label: "Cancel",
                        disable: _ctx.recovering,
                        onClick: $event => (_ctx.recovery = null)
                      }, null, 8 /* PROPS */, ["disable", "onClick"]),
                      _createVNode(_component_q_btn, {
                        color: "primary",
                        label: "Check payment",
                        disable: !_ctx.recovery.wallet || (!!_ctx.recovery.terminal && !_ctx.recovery.confirmed),
                        loading: _ctx.recovering,
                        onClick: _ctx.checkPayment
                      }, null, 8 /* PROPS */, ["disable", "loading", "onClick"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }))
            : _createCommentVNode("v-if", true)
        ]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["model-value"]),
      _cache[9] || (_cache[9] = _createElementVNode("div", { class: "q-mt-lg" }, [
        _createElementVNode("span", { class: "text-h5" }, "Orders")
      ], -1 /* CACHED */)),
      _createVNode(_component_q_card, {
        id: "ordersCard",
        class: "q-mt-xs"
      }, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, { class: "" }, {
            default: _withCtx(() => [
              _createElementVNode("div", _hoisted_5, [
                _createElementVNode("div", _hoisted_6, [
                  _createVNode(_component_q_input, {
                    label: "Search",
                    debounce: "200",
                    dense: "",
                    class: "q-pr-xl",
                    modelValue: _ctx.ordersTable.search,
                    "onUpdate:modelValue": $event => ((_ctx.ordersTable.search) = $event)
                  }, {
                    before: _withCtx(() => [
                      _createVNode(_component_q_icon, { name: "search" })
                    ]),
                    append: _withCtx(() => [
                      (_ctx.ordersTable.search !== '')
                        ? (_openBlock(), _createBlock(_component_q_icon, {
                            key: 0,
                            name: "close",
                            onClick: $event => (_ctx.ordersTable.search = ''),
                            class: "cursor-pointer"
                          }, null, 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", _hoisted_7, [
                  _createVNode(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    icon: "file_download",
                    onClick: _ctx.exportOrdersCSV
                  }, {
                    default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
                      _createTextVNode("CSV", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createVNode(_component_q_table, {
                dense: "",
                "rows-per-page-options": [5,10,20,50,100],
                flat: "",
                rows: _ctx.ordersList,
                "row-key": "id",
                columns: _ctx.ordersTable.columns,
                pagination: _ctx.ordersTable.pagination,
                "onUpdate:pagination": $event => ((_ctx.ordersTable.pagination) = $event),
                loading: _ctx.ordersTable.loading,
                onRequest: _ctx.getOrders
              }, {
                header: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_th, { "auto-width": "" }),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_th, {
                          key: col.name,
                          props: props
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(col.label), 1 /* TEXT */)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                body: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          (!props.row.paid && props.row.recoverable)
                            ? (_openBlock(), _createBlock(_component_q_btn, {
                                key: 0,
                                flat: "",
                                dense: "",
                                size: "xs",
                                icon: "sync",
                                "aria-label": "Recover Lightning payment",
                                color: "primary",
                                onClick: _withModifiers($event => (_ctx.recover(props.row)), ["stop"])
                              }, {
                                default: _withCtx(() => [
                                  _createVNode(_component_q_tooltip, null, {
                                    default: _withCtx(() => [...(_cache[5] || (_cache[5] = [
                                      _createTextVNode("Recover Lightning payment", -1 /* CACHED */)
                                    ]))]),
                                    _: 1 /* STABLE */
                                  })
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["onClick"]))
                            : _createCommentVNode("v-if", true),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            color: props.row.shipped ? 'green' : 'grey',
                            icon:
                      props.row.shipped ? 'local_shipping' : 'local_shipping'
                    ,
                            "aria-label": props.row.shipped ? 'Mark unshipped' : 'Mark shipped',
                            onClick: _withModifiers($event => (_ctx.toggleShipped(props.row)), ["stop"]),
                            class: "q-mr-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [
                                  _createElementVNode("span", {
                                    textContent: _toDisplayString(
                          props.row.shipped ? 'Mark unshipped' : 'Mark shipped'
                        )
                                  }, null, 8 /* PROPS */, _hoisted_8)
                                ]),
                                _: 2 /* DYNAMIC */
                              }, 1024 /* DYNAMIC_SLOTS */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["color", "icon", "aria-label", "onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            icon: "launch",
                            color: "primary",
                            "aria-label": "Open public page",
                            onClick: $event => (_ctx.track(props.row.id)),
                            class: "q-mr-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
                                  _createTextVNode("Open public page", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            icon: "print",
                            "aria-label": "Print shipping label",
                            color: "primary",
                            onClick: $event => (_ctx.label(props.row.id)),
                            class: "q-mr-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[7] || (_cache[7] = [
                                  _createTextVNode("Print shipping label", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            onClick: $event => (_ctx.deleteOrders(props.row.id)),
                            icon: "cancel",
                            "aria-label": "Delete",
                            color: "pink",
                            class: "q-mr-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[8] || (_cache[8] = [
                                  _createTextVNode(" Delete ", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_td, {
                          key: col.name,
                          props: props
                        }, {
                          default: _withCtx(() => [
                            (col.field == 'amount_msat')
                              ? (_openBlock(), _createElementBlock("div", _hoisted_9, [
                                  _createElementVNode("span", {
                                    textContent: _toDisplayString(_ctx.formatBalance(col.value))
                                  }, null, 8 /* PROPS */, _hoisted_10)
                                ]))
                              : (col.field == 'paid')
                                ? (_openBlock(), _createElementBlock("div", _hoisted_11, [
                                    _createVNode(_component_q_badge, {
                                      color: col.value ? 'green' : 'grey',
                                      align: "middle"
                                    }, {
                                      default: _withCtx(() => [
                                        _createTextVNode(_toDisplayString(col.value ? 'Yes' : 'No'), 1 /* TEXT */)
                                      ]),
                                      _: 2 /* DYNAMIC */
                                    }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["color"])
                                  ]))
                                : (col.field == 'shipped')
                                  ? (_openBlock(), _createElementBlock("div", _hoisted_12, [
                                      _createVNode(_component_q_badge, {
                                        color: col.value ? 'green' : 'orange',
                                        align: "middle"
                                      }, {
                                        default: _withCtx(() => [
                                          _createTextVNode(_toDisplayString(col.value ? 'Yes' : 'No'), 1 /* TEXT */)
                                        ]),
                                        _: 2 /* DYNAMIC */
                                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["color"])
                                    ]))
                                  : (col.field == 'created_at')
                                    ? (_openBlock(), _createElementBlock("div", _hoisted_13, [
                                        _createElementVNode("span", {
                                          textContent: _toDisplayString(_ctx.dateFromNow(col.value))
                                        }, null, 8 /* PROPS */, _hoisted_14)
                                      ]))
                                    : (col.name==='id')
                                      ? (_openBlock(), _createElementBlock("div", _hoisted_15, _toDisplayString(col.value.slice(0,8)) + "…", 1 /* TEXT */))
                                      : (_openBlock(), _createElementBlock("div", _hoisted_16, _toDisplayString(col.value), 1 /* TEXT */))
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination", "loading", "onRequest"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createElementVNode("div", _hoisted_17, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [...(_cache[10] || (_cache[10] = [
              _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, "Orders", -1 /* CACHED */),
              _createElementVNode("p", null, "View TPoS and Webshop orders. Automatic imports require updated callers.", -1 /* CACHED */)
            ]))]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
            default: _withCtx(() => [
              _createVNode(_component_q_separator),
              _createVNode(_component_q_list, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_separator),
                  _createVNode(_component_q_expansion_item, {
                    group: "extras",
                    icon: "info",
                    label: "More info"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_card, null, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_card_section, null, {
                            default: _withCtx(() => [...(_cache[11] || (_cache[11] = [
                              _createElementVNode("p", null, "Choose the wallet used for sales in Settings and approve its incoming payment watch. Orders stay unpaid until a matching receipt arrives. Enable direct notifications in Settings to use the instance messaging providers.", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.settingsFormDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        (_ctx.settingsFormDialog.show)
          ? (_openBlock(), _createBlock(_component_q_card, {
              key: 0,
              class: "q-pa-lg q-pt-xl lnbits__dialog-card q-col-gutter-md"
            }, {
              default: _withCtx(() => [
                _cache[17] || (_cache[17] = _createElementVNode("span", { class: "text-h5" }, "Settings", -1 /* CACHED */)),
                _createVNode(_component_q_select, {
                  filled: "",
                  dense: "",
                  clearable: "",
                  modelValue: _ctx.settingsFormDialog.data.fiat_denomination,
                  "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.fiat_denomination) = $event),
                  options: _ctx.currencyOptions,
                  label: "Fiat denomination",
                  hint: "  (optional)"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                _createVNode(_component_q_expansion_item, {
                  dense: "",
                  "expand-separator": "",
                  icon: "notifications",
                  label: "Notification channels"
                }, {
                  default: _withCtx(() => [
                    _createVNode(_component_q_card, { class: "q-pa-md" }, {
                      default: _withCtx(() => [
                        _cache[12] || (_cache[12] = _createElementVNode("div", { class: "text-caption" }, "New order alerts go to your saved LNbits channels.", -1 /* CACHED */)),
                        _createVNode(_component_q_option_group, {
                          inline: "",
                          type: "checkbox",
                          modelValue: _ctx.settingsFormDialog.data.owner_channels,
                          "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.owner_channels) = $event),
                          options: _ctx.channels
                        }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                        _createVNode(_component_q_toggle, {
                          modelValue: _ctx.settingsFormDialog.data.direct_notifications,
                          "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.direct_notifications) = $event),
                          label: "Send to custom merchant and customer contacts"
                        }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                        _cache[13] || (_cache[13] = _createElementVNode("p", { class: "text-caption" }, "Sends new order notices to the contacts below and order and shipping updates to customer email and npub. Requires configured LNbits providers.", -1 /* CACHED */))
                      ]),
                      _: 1 /* STABLE */
                    }),
                    _createVNode(_component_q_card, null, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_card_section, null, {
                          default: _withCtx(() => [
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.settingsFormDialog.data.npub,
                              "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.npub) = $event),
                              modelModifiers: { trim: true },
                              label: "Nostr public key (npub)",
                              hint: "  (optional)"
                            }, {
                              after: _withCtx(() => [
                                _createVNode(_component_q_icon, {
                                  name: "help_outline",
                                  size: "xs"
                                }, {
                                  default: _withCtx(() => [
                                    _createVNode(_component_q_tooltip, { class: "text-left" }, {
                                      default: _withCtx(() => [...(_cache[14] || (_cache[14] = [
                                        _createElementVNode("span", null, " If you want to receive notifications via Nostr, enter your npub here. ", -1 /* CACHED */)
                                      ]))]),
                                      _: 1 /* STABLE */
                                    })
                                  ]),
                                  _: 1 /* STABLE */
                                })
                              ]),
                              _: 1 /* STABLE */
                            }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.settingsFormDialog.data.telegram,
                              "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.telegram) = $event),
                              modelModifiers: { trim: true },
                              label: "Telegram chat ID",
                              hint: "  (optional)"
                            }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.settingsFormDialog.data.email,
                              "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.email) = $event),
                              modelModifiers: { trim: true },
                              label: "Email",
                              hint: "  (optional)"
                            }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                          ]),
                          _: 1 /* STABLE */
                        })
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_expansion_item, {
                  dense: "",
                  "expand-separator": "",
                  icon: "mark_email_read",
                  label: "Customer messages"
                }, {
                  default: _withCtx(() => [
                    _createVNode(_component_q_card, null, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_card_section, null, {
                          default: _withCtx(() => [
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.settingsFormDialog.data.message_order_received,
                              "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.message_order_received) = $event),
                              modelModifiers: { trim: true },
                              label: "Message to customer on order received",
                              hint: "  (optional)",
                              type: "textarea"
                            }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.settingsFormDialog.data.message_order_shipped,
                              "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.message_order_shipped) = $event),
                              modelModifiers: { trim: true },
                              label: "Message to customer when order shipped",
                              hint: "  (optional)",
                              type: "textarea"
                            }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                          ]),
                          _: 1 /* STABLE */
                        })
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_expansion_item, {
                  dense: "",
                  "expand-separator": "",
                  icon: "store",
                  label: "Business details"
                }, {
                  default: _withCtx(() => [
                    _createVNode(_component_q_card, null, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_card_section, null, {
                          default: _withCtx(() => [
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.settingsFormDialog.data.business_name,
                              "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.business_name) = $event),
                              modelModifiers: { trim: true },
                              label: "Business name",
                              hint: "  (optional)"
                            }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.settingsFormDialog.data.business_address,
                              "onUpdate:modelValue": $event => ((_ctx.settingsFormDialog.data.business_address) = $event),
                              modelModifiers: { trim: true },
                              label: "Business address",
                              hint: "  (optional)",
                              type: "textarea"
                            }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                          ]),
                          _: 1 /* STABLE */
                        })
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_expansion_item, {
                  dense: "",
                  "expand-separator": "",
                  icon: "account_balance_wallet",
                  label: "Verify payments"
                }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", _hoisted_18, [
                      _createVNode(_component_q_select, {
                        class: "col",
                        filled: "",
                        dense: "",
                        modelValue: _ctx.wallet,
                        "onUpdate:modelValue": $event => ((_ctx.wallet) = $event),
                        options: _ctx.wallets,
                        label: "Wallet",
                        "emit-value": "",
                        "map-options": ""
                      }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                      _createVNode(_component_q_btn, {
                        class: "q-ml-sm",
                        color: "primary",
                        label: "Watch",
                        disable: !_ctx.wallet,
                        onClick: _ctx.watch
                      }, null, 8 /* PROPS */, ["disable", "onClick"])
                    ])
                  ]),
                  _: 1 /* STABLE */
                }),
                _createElementVNode("div", _hoisted_19, [
                  _createVNode(_component_q_btn, {
                    onClick: _ctx.updateSettings,
                    unelevated: "",
                    color: "primary",
                    type: "button"
                  }, {
                    default: _withCtx(() => [...(_cache[15] || (_cache[15] = [
                      _createTextVNode("Update", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"]),
                  _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    class: "q-ml-auto"
                  }, {
                    default: _withCtx(() => [...(_cache[16] || (_cache[16] = [
                      _createTextVNode("Cancel", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  })), [
                    [_directive_close_popup]
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
  ]))
}
})()
const publicView = (()=>{
const { toDisplayString: _toDisplayString, openBlock: _openBlock, createElementBlock: _createElementBlock, createCommentVNode: _createCommentVNode, resolveComponent: _resolveComponent, createVNode: _createVNode, createElementVNode: _createElementVNode, withCtx: _withCtx, createTextVNode: _createTextVNode, renderList: _renderList, Fragment: _Fragment, createBlock: _createBlock } = Vue

const _hoisted_1 = {
  key: 0,
  class: "text-center q-pa-lg"
}
const _hoisted_2 = {
  key: 1,
  class: "text-center"
}
const _hoisted_3 = {
  key: 2,
  class: "row q-col-gutter-md justify-center"
}
const _hoisted_4 = { class: "col-12 col-sm-6 col-md-5 col-lg-4" }
const _hoisted_5 = ["textContent"]
const _hoisted_6 = ["textContent"]
const _hoisted_7 = ["textContent"]
const _hoisted_8 = {
  key: 0,
  class: "text-caption"
}
const _hoisted_9 = ["textContent"]
const _hoisted_10 = { class: "text-caption" }
const _hoisted_11 = ["textContent"]
const _hoisted_12 = ["textContent"]
const _hoisted_13 = {
  key: 1,
  class: "text-caption"
}
const _hoisted_14 = { class: "col-12 col-sm-6 col-md-5 col-lg-4 q-gutter-y-md" }
const _hoisted_15 = { class: "q-mb-sm q-mt-none" }
const _hoisted_16 = ["textContent"]
const _hoisted_17 = { class: "q-my-none" }
const _hoisted_18 = ["textContent"]
const _hoisted_19 = { class: "q-my-none" }
const _hoisted_20 = ["textContent"]
const _hoisted_21 = { class: "q-my-none" }
const _hoisted_22 = ["textContent"]

return function render(_ctx, _cache) {
  const _component_q_spinner = _resolveComponent("q-spinner")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_badge = _resolveComponent("q-badge")
  const _component_q_item_label = _resolveComponent("q-item-label")
  const _component_q_item_section = _resolveComponent("q-item-section")
  const _component_q_item = _resolveComponent("q-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_card = _resolveComponent("q-card")

  return (_ctx.error)
    ? (_openBlock(), _createElementBlock("div", _hoisted_1, _toDisplayString(_ctx.error), 1 /* TEXT */))
    : (!_ctx.publicPageData.id)
      ? (_openBlock(), _createElementBlock("div", _hoisted_2, [
          _createVNode(_component_q_spinner, {
            color: "primary",
            size: "lg"
          })
        ]))
      : (_openBlock(), _createElementBlock("div", _hoisted_3, [
          _createElementVNode("div", _hoisted_4, [
            _createVNode(_component_q_card, { class: "q-pa-lg" }, {
              default: _withCtx(() => [
                _createVNode(_component_q_card_section, { class: "q-pa-none q-mb-md" }, {
                  default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
                    _createElementVNode("span", { class: "text-h5" }, "Order", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_card_section, { class: "q-pa-none q-mb-md" }, {
                  default: _withCtx(() => [
                    _createVNode(_component_q_btn, {
                      unelevated: "",
                      color: "primary",
                      icon: "print",
                      onClick: _ctx.printOrder,
                      class: "q-mr-sm"
                    }, {
                      default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                        _createTextVNode("Print Order", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["onClick"]),
                    _createVNode(_component_q_btn, {
                      outline: "",
                      color: "grey-8",
                      icon: "local_shipping",
                      onClick: _ctx.printLabel
                    }, {
                      default: _withCtx(() => [...(_cache[2] || (_cache[2] = [
                        _createTextVNode("Print Label", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["onClick"])
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_card_section, { class: "q-pa-none q-mb-md" }, {
                  default: _withCtx(() => [
                    _cache[3] || (_cache[3] = _createElementVNode("div", { class: "text-subtitle2 q-mb-xs" }, "Order ID", -1 /* CACHED */)),
                    _createElementVNode("div", {
                      class: "text-caption",
                      textContent: _toDisplayString(_ctx.publicPageData.id)
                    }, null, 8 /* PROPS */, _hoisted_5)
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_card_section, { class: "q-pa-none q-mb-md" }, {
                  default: _withCtx(() => [
                    _cache[4] || (_cache[4] = _createElementVNode("div", { class: "text-subtitle2 q-mb-xs" }, "Amount", -1 /* CACHED */)),
                    _createElementVNode("div", {
                      class: "text-caption",
                      textContent: _toDisplayString(_ctx.formatBalance(_ctx.publicPageData.amount_msat))
                    }, null, 8 /* PROPS */, _hoisted_6),
                    (_ctx.publicPageData.fiat_amount && _ctx.publicPageData.fiat_currency)
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 0,
                          class: "text-caption",
                          textContent: _toDisplayString(
              _ctx.formatFiatAmount(
                _ctx.publicPageData.fiat_amount,
                _ctx.publicPageData.fiat_currency
              )
            )
                        }, null, 8 /* PROPS */, _hoisted_7))
                      : _createCommentVNode("v-if", true)
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_card_section, { class: "q-pa-none q-mb-md" }, {
                  default: _withCtx(() => [
                    _cache[6] || (_cache[6] = _createElementVNode("div", { class: "text-subtitle2 q-mb-xs" }, "Delivery", -1 /* CACHED */)),
                    _cache[7] || (_cache[7] = _createElementVNode("div", { class: "text-caption" }, "Contact details are private.", -1 /* CACHED */)),
                    (_ctx.publicPageData.weight)
                      ? (_openBlock(), _createElementBlock("div", _hoisted_8, [
                          _cache[5] || (_cache[5] = _createTextVNode(" Weight: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.publicPageData.weight)
                          }, null, 8 /* PROPS */, _hoisted_9)
                        ]))
                      : _createCommentVNode("v-if", true)
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_card_section, { class: "q-pa-none q-mb-md" }, {
                  default: _withCtx(() => [
                    _cache[8] || (_cache[8] = _createElementVNode("div", { class: "text-subtitle2 q-mb-xs" }, "Status", -1 /* CACHED */)),
                    _createElementVNode("div", _hoisted_10, [
                      _createVNode(_component_q_badge, {
                        color: _ctx.publicPageData.paid ? 'green' : 'grey',
                        align: "middle"
                      }, {
                        default: _withCtx(() => [
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.publicPageData.paid ? 'Paid' : 'Unpaid')
                          }, null, 8 /* PROPS */, _hoisted_11)
                        ]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["color"]),
                      _createVNode(_component_q_badge, {
                        class: "q-ml-sm",
                        color: _ctx.publicPageData.shipped ? 'green' : 'orange',
                        align: "middle"
                      }, {
                        default: _withCtx(() => [
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.publicPageData.shipped ? 'Shipped' : 'Not shipped')
                          }, null, 8 /* PROPS */, _hoisted_12)
                        ]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["color"])
                    ])
                  ]),
                  _: 1 /* STABLE */
                }),
                _createVNode(_component_q_card_section, { class: "q-pa-none q-mb-md" }, {
                  default: _withCtx(() => [
                    _cache[9] || (_cache[9] = _createElementVNode("div", { class: "text-subtitle2 q-mb-xs" }, "Items", -1 /* CACHED */)),
                    (_ctx.publicPageData.items && _ctx.publicPageData.items.length)
                      ? (_openBlock(), _createBlock(_component_q_list, {
                          key: 0,
                          dense: "",
                          bordered: "",
                          separator: ""
                        }, {
                          default: _withCtx(() => [
                            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.publicPageData.items, (item, idx) => {
                              return (_openBlock(), _createBlock(_component_q_item, { key: idx }, {
                                default: _withCtx(() => [
                                  _createVNode(_component_q_item_section, null, {
                                    default: _withCtx(() => [
                                      _createVNode(_component_q_item_label, {
                                        textContent: _toDisplayString(item.title || item.name || item.id || 'Item')
                                      }, null, 8 /* PROPS */, ["textContent"]),
                                      (item.note)
                                        ? (_openBlock(), _createBlock(_component_q_item_label, {
                                            key: 0,
                                            caption: "",
                                            textContent: _toDisplayString(item.note)
                                          }, null, 8 /* PROPS */, ["textContent"]))
                                        : _createCommentVNode("v-if", true)
                                    ]),
                                    _: 2 /* DYNAMIC */
                                  }, 1024 /* DYNAMIC_SLOTS */),
                                  _createVNode(_component_q_item_section, { side: "" }, {
                                    default: _withCtx(() => [
                                      _createVNode(_component_q_item_label, {
                                        textContent: _toDisplayString(item.quantity || 1)
                                      }, null, 8 /* PROPS */, ["textContent"])
                                    ]),
                                    _: 2 /* DYNAMIC */
                                  }, 1024 /* DYNAMIC_SLOTS */)
                                ]),
                                _: 2 /* DYNAMIC */
                              }, 1024 /* DYNAMIC_SLOTS */))
                            }), 128 /* KEYED_FRAGMENT */))
                          ]),
                          _: 1 /* STABLE */
                        }))
                      : (_openBlock(), _createElementBlock("div", _hoisted_13, "No line items"))
                  ]),
                  _: 1 /* STABLE */
                })
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _createElementVNode("div", _hoisted_14, [
            _createVNode(_component_q_card, null, {
              default: _withCtx(() => [
                _createVNode(_component_q_card_section, null, {
                  default: _withCtx(() => [
                    _createElementVNode("h6", _hoisted_15, [
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.publicPageData.tpos_name || _ctx.publicPageData.source)
                      }, null, 8 /* PROPS */, _hoisted_16)
                    ]),
                    _createElementVNode("p", _hoisted_17, [
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.formatDate(_ctx.publicPageData.created_at))
                      }, null, 8 /* PROPS */, _hoisted_18)
                    ]),
                    _createElementVNode("p", _hoisted_19, [
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.publicPageData.business_name)
                      }, null, 8 /* PROPS */, _hoisted_20)
                    ]),
                    _createElementVNode("p", _hoisted_21, [
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.publicPageData.business_address)
                      }, null, 8 /* PROPS */, _hoisted_22)
                    ])
                  ]),
                  _: 1 /* STABLE */
                })
              ]),
              _: 1 /* STABLE */
            })
          ])
        ]))
}
})()
const receiptView = (()=>{
const { toDisplayString: _toDisplayString, createElementVNode: _createElementVNode, openBlock: _openBlock, createElementBlock: _createElementBlock, createCommentVNode: _createCommentVNode, renderList: _renderList, Fragment: _Fragment } = Vue

const _hoisted_1 = { style: {"padding":"16px","font-family":"Arial, sans-serif","color":"#111","font-size":"14px","overflow-wrap":"anywhere"} }
const _hoisted_2 = { style: {"text-align":"center","margin-bottom":"12px"} }
const _hoisted_3 = { style: {"font-size":"18px","margin":"0 0 4px"} }
const _hoisted_4 = {
  key: 0,
  style: {"font-size":"9px","color":"#555","margin-bottom":"4px"}
}
const _hoisted_5 = { style: {"font-size":"10px","white-space":"pre-line"} }
const _hoisted_6 = { style: {"margin-bottom":"12px","line-height":"1.45","break-inside":"avoid"} }
const _hoisted_7 = { key: 0 }
const _hoisted_8 = {
  key: 0,
  style: {"width":"100%","border-collapse":"collapse","font-size":"12px"}
}
const _hoisted_9 = { style: {"break-inside":"avoid"} }
const _hoisted_10 = { style: {"padding":"6px 0","border-bottom":"1px solid #ddd"} }
const _hoisted_11 = { style: {"text-align":"right","padding":"6px 0","border-bottom":"1px solid #ddd"} }

return function render(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createElementVNode("h1", _hoisted_3, _toDisplayString(_ctx.order.business_name || 'Order'), 1 /* TEXT */),
      (_ctx.order.business_address)
        ? (_openBlock(), _createElementBlock("div", _hoisted_4, "RETURN ADDRESS"))
        : _createCommentVNode("v-if", true),
      _createElementVNode("div", _hoisted_5, _toDisplayString(_ctx.order.business_address), 1 /* TEXT */)
    ]),
    _createElementVNode("div", _hoisted_6, [
      _cache[0] || (_cache[0] = _createElementVNode("div", { style: {"font-size":"12px","color":"#555"} }, "ORDER", -1 /* CACHED */)),
      _createElementVNode("div", null, _toDisplayString(_ctx.order.id), 1 /* TEXT */),
      _createElementVNode("div", null, "Amount: " + _toDisplayString(_ctx.formatBalance(_ctx.order.amount_msat)), 1 /* TEXT */),
      (_ctx.order.fiat_amount != null && _ctx.order.fiat_currency)
        ? (_openBlock(), _createElementBlock("div", _hoisted_7, "Fiat amount: " + _toDisplayString(_ctx.formatFiatAmount(_ctx.order.fiat_amount, _ctx.order.fiat_currency)), 1 /* TEXT */))
        : _createCommentVNode("v-if", true),
      _createElementVNode("div", null, _toDisplayString(_ctx.formatDate(_ctx.order.created_at)), 1 /* TEXT */),
      _createElementVNode("div", null, _toDisplayString(_ctx.order.paid ? 'Paid' : 'Unpaid') + " · " + _toDisplayString(_ctx.order.shipped ? 'Shipped' : 'Not shipped'), 1 /* TEXT */)
    ]),
    (_ctx.order.items.length)
      ? (_openBlock(), _createElementBlock("table", _hoisted_8, [
          _cache[1] || (_cache[1] = _createElementVNode("caption", { style: {"text-align":"left","color":"#555"} }, "ITEMS", -1 /* CACHED */)),
          _cache[2] || (_cache[2] = _createElementVNode("thead", null, [
            _createElementVNode("tr", null, [
              _createElementVNode("th", { style: {"text-align":"left","padding":"6px 0","border-bottom":"1px solid #ddd"} }, "Item"),
              _createElementVNode("th", { style: {"width":"60px","text-align":"right","padding":"6px 0","border-bottom":"1px solid #ddd"} }, "Qty")
            ])
          ], -1 /* CACHED */)),
          _createElementVNode("tbody", null, [
            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.order.items, (item) => {
              return (_openBlock(), _createElementBlock("tr", _hoisted_9, [
                _createElementVNode("td", _hoisted_10, _toDisplayString(item.name), 1 /* TEXT */),
                _createElementVNode("td", _hoisted_11, _toDisplayString(item.quantity), 1 /* TEXT */)
              ]))
            }), 256 /* UNKEYED_FRAGMENT */))
          ])
        ]))
      : _createCommentVNode("v-if", true)
  ]))
}
})()
const labelView = (()=>{
const { createElementVNode: _createElementVNode, toDisplayString: _toDisplayString, openBlock: _openBlock, createElementBlock: _createElementBlock, createCommentVNode: _createCommentVNode, createTextVNode: _createTextVNode } = Vue

const _hoisted_1 = { style: {"padding":"16px","font-family":"Arial, sans-serif","color":"#111","overflow-wrap":"anywhere","break-inside":"avoid"} }
const _hoisted_2 = { style: {"border":"2px solid #000","padding":"12px"} }
const _hoisted_3 = { style: {"width":"100%","border-collapse":"collapse","font-size":"13px"} }
const _hoisted_4 = {
  key: 0,
  style: {"border-bottom":"2px solid #000"}
}
const _hoisted_5 = { style: {"padding":"12px 4px","white-space":"pre-line","font-weight":"600"} }
const _hoisted_6 = {
  key: 1,
  style: {"border-bottom":"2px solid #000"}
}
const _hoisted_7 = { style: {"padding":"12px 4px"} }
const _hoisted_8 = { style: {"white-space":"pre-line","margin-top":"4px"} }
const _hoisted_9 = { style: {"padding":"12px 4px","font-size":"12px","font-weight":"600"} }
const _hoisted_10 = { style: {"display":"inline-block","width":"50%","vertical-align":"top"} }
const _hoisted_11 = {
  key: 0,
  style: {"display":"inline-block","vertical-align":"top"}
}
const _hoisted_12 = { style: {"border-top":"2px solid #000","padding":"12px 4px","text-align":"center","font-size":"10px"} }
const _hoisted_13 = ["src"]

return function render(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createElementVNode("table", _hoisted_3, [
        _createElementVNode("tbody", null, [
          (_ctx.order.address)
            ? (_openBlock(), _createElementBlock("tr", _hoisted_4, [
                _cache[0] || (_cache[0] = _createElementVNode("th", { style: {"width":"82px","text-align":"left","vertical-align":"top","font-size":"11px","padding":"8px 4px"} }, [
                  _createElementVNode("span", { style: {"display":"inline-block","padding":"4px 10px","border":"1px solid #000"} }, "SHIP TO")
                ], -1 /* CACHED */)),
                _createElementVNode("td", _hoisted_5, _toDisplayString(_ctx.order.address), 1 /* TEXT */)
              ]))
            : _createCommentVNode("v-if", true),
          (_ctx.order.business_name || _ctx.order.business_address)
            ? (_openBlock(), _createElementBlock("tr", _hoisted_6, [
                _cache[1] || (_cache[1] = _createElementVNode("th", { style: {"width":"82px","text-align":"left","vertical-align":"top","font-size":"11px","padding":"12px 4px"} }, "FROM", -1 /* CACHED */)),
                _createElementVNode("td", _hoisted_7, [
                  _createElementVNode("strong", null, _toDisplayString(_ctx.order.business_name), 1 /* TEXT */),
                  _createElementVNode("div", _hoisted_8, _toDisplayString(_ctx.order.business_address), 1 /* TEXT */)
                ])
              ]))
            : _createCommentVNode("v-if", true)
        ])
      ]),
      _createElementVNode("div", _hoisted_9, [
        _createElementVNode("div", _hoisted_10, [
          _cache[2] || (_cache[2] = _createElementVNode("div", { style: {"font-size":"10px","margin-bottom":"4px"} }, "ORDER ID", -1 /* CACHED */)),
          _createTextVNode(" " + _toDisplayString(_ctx.order.id), 1 /* TEXT */)
        ]),
        (_ctx.order.weight)
          ? (_openBlock(), _createElementBlock("div", _hoisted_11, [
              _cache[3] || (_cache[3] = _createElementVNode("div", { style: {"font-size":"10px","margin-bottom":"4px"} }, "WEIGHT", -1 /* CACHED */)),
              _createTextVNode(" " + _toDisplayString(_ctx.order.weight), 1 /* TEXT */)
            ]))
          : _createCommentVNode("v-if", true),
        _cache[4] || (_cache[4] = _createElementVNode("div", { style: {"font-size":"10px","margin":"12px 0 4px"} }, "SHIPPING DATE", -1 /* CACHED */)),
        _createTextVNode(" " + _toDisplayString(_ctx.formatDate(_ctx.order.created_at)), 1 /* TEXT */)
      ]),
      _createElementVNode("div", _hoisted_12, [
        _createElementVNode("img", {
          src: _ctx.qr,
          alt: "Order QR",
          width: "160",
          height: "160",
          style: {"display":"block","margin":"0 auto 8px"}
        }, null, 8 /* PROPS */, _hoisted_13),
        _cache[5] || (_cache[5] = _createTextVNode(" SCAN FOR ORDER ", -1 /* CACHED */))
      ])
    ])
  ]))
}
})()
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
