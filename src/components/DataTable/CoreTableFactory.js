import { h } from 'vue'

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

export default Object.freeze(CoreTableFactory)
