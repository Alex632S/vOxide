import { ref, h, onMounted, watch } from 'vue'

const CoreTableFactory = {
  /**
   * Создаёт VNode таблицы
   * @param thead - VNode заголовка (thead)
   * @param tbody - VNode тела (tbody)
   * @param tConfig - дополнительные атрибуты таблицы
   */
  table: function (thead, tbody, tConfig = null) {
    return h('table', tConfig, [thead, tbody])
  },

  /**
   * Создаёт VNode строки таблицы
   * @param trCell - массив VNode ячеек (th/td)
   * @param trConfig - атрибуты строки
   * @param key - уникальный ключ для строки
   */
  tr: function (trCell, trConfig = null, key = null) {
    const config = { ...trConfig }
    if (key !== null) {
      config.key = key
    }
    return h('tr', config, trCell)
  },

  /**
   * Создаёт VNode заголовка таблицы (thead) с колонками (th)
   * @param thCell - массив заголовков колонок
   * @param theadConfig - атрибуты thead
   * @param thConfig - атрибуты каждой ячейки th
   */
  head: function (thCell = [], theadConfig = null, thConfig = null) {
    return h('thead', theadConfig, [
      this.tr(
        thCell.map((thInner, index) => {
          // Используем attrs для key, а не как проп
          const thAttrs = { ...thConfig }
          thAttrs.key = `th-${index}`
          return h('th', thAttrs, thInner)
        }),
        null,
        'thead-row'
      )
    ])
  },

  /**
   * Создаёт VNode тела таблицы (tbody) со строками данных
   * @param tdCell - двумерный массив данных для ячеек
   * @param tbodyConfig - атрибуты tbody
   * @param tdConfig - атрибуты каждой ячейки td
   */
  body: function (tdCell = [], tbodyConfig = null, tdConfig = null) {
    return h(
      'tbody',
      tbodyConfig,
      tdCell.map((tItem, rowIndex) => {
        return this.tr(
          tItem.map((tdValue, colIndex) => {
            const tdAttrs = { ...tdConfig }
            tdAttrs.key = `td-${rowIndex}-${colIndex}`
            return h('td', tdAttrs, tdValue)
          }),
          null,
          `row-${rowIndex}`
        )
      })
    )
  }
}

Object.freeze(CoreTableFactory)

const Table = {
  build: CoreTableFactory.table.bind(CoreTableFactory),
  head: CoreTableFactory.head.bind(CoreTableFactory),
  body: CoreTableFactory.body.bind(CoreTableFactory)
}

export default {
  name: 'Table',
  props: {
    data: {
      type: Array,
      required: true,
      default: () => []
    },
    loader: {
      type: String,
      required: true,
      default: () => 'Loading...'
    }
  },

  setup(props, { slots }) {
    // Хранилище конфигурации колонок, полученных из слотов
    const columns = ref([])

    /**
     * Извлекает конфигурацию колонок из слотов
     * Ищет дочерние компоненты с именем 'Column' и собирает их props
     */
    const extractColumnsFromSlots = () => {
      const slotChildren = slots.default?.()

      if (!slotChildren) return

      columns.value = slotChildren
        .filter((vnode) => vnode.type?.name === 'Column')
        .map((vnode, index) => ({
          head: vnode.props?.head || '',
          key: vnode.props?.key || '',
          _vnodeKey: vnode.key || `column-${index}`
        }))
        .filter((column) => column.key)
    }

    watch(
      () => slots.default?.(),
      () => {
        extractColumnsFromSlots()
      },
      { deep: true }
    )

    onMounted(() => {
      extractColumnsFromSlots()
    })

    return () => {
      if (!columns.value.length || !props.data.length) {
        return h('div', { key: 'loader' }, props.loader)
      }

      const headers = columns.value.map((col) => col.head)

      const rows = props.data.map((item) =>
        columns.value.map((col) => item[col.key])
      )

      return h('div', { key: 'table-container' }, [
        Table.build(
          Table.head(headers), // Убрал передачу thConfig с key
          Table.body(rows)
        ),
        slots.default
          ? h('div', { key: 'slots-content' }, slots.default())
          : null
      ])
    }
  }
}
