import { ref, h, onMounted, watch } from 'vue'
import CoreTableFactory from './CoreTableFactory'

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
        Table.build(Table.head(headers), Table.body(rows)),
        slots.default
          ? h('div', { key: 'slots-content' }, slots.default())
          : null
      ])
    }
  }
}
