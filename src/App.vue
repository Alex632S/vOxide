<template>
  <Table :data="data" loader="Загрузка...">
    <Column key="id" head="Id" />
    <Column key="email" head="Email" />
    <Column key="email" head="Email" />
    <span>Что-то ещё</span>
  </Table>
</template>

<script setup>
  import Table from '@datatable/DataTable'
  import Column from '@datatable/Column'
  import { data } from '@datatable/data-for-table'
</script>
