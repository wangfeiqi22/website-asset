<template>
  <div class="pageable-table">
    <div class="pageable-table-wrapper">
      <ElTable
        ref="table"
        :data="records"
        border
        stripe
        highlight-current-row
        :height="height"
        :class="['flex-item', { 'header-bold': headerBold }]"
        v-bind="$attrs"
        @current-change="onCurrentChange"
        @sort-change="onSortChange">
        <ElTableColumn
          v-if="multiple && selection"
          :selectable="selectable ? selectable : () => true"
          type="selection"
          width="45"
          class-name="pageable-table-cell-center"
          align="center" />
        <ElTableColumn v-if="!multiple && selection" class-name="single-select-column" width="45" align="center">
          <template #default="{ row }">
            <ElRadio :label="true" :value="currentRow && currentRow[$attrs['row-key'] || 'id'] === row[$attrs['row-key'] || 'id']">
              <span></span>
            </ElRadio>
          </template>
        </ElTableColumn>
        <ElTableColumn v-if="showIndex" type="index" label="序号" :width="indexWidth" align="center">
          <template #default="{ $index }">
            {{ (page.page - 1) * page.limit + $index + 1 || $index + 1 }}
          </template>
        </ElTableColumn>
        <template #empty>
          <template v-if="tableStatus === TABLE_STATUS.loading">
            <span class="pageable-table-loading">
              <i class="table-status-icon el-icon-loading"></i>
              加载中...
            </span>
          </template>
          <template v-else-if="tableStatus === TABLE_STATUS.error">
            <ElButton class="pageable-table-error" icon="table-status-icon fa fa-frown-o" @click="getPage">加载失败，点击重试！</ElButton>
          </template>
          <template v-else>暂无数据</template>
        </template>
        <slot>
          <ElTableColumn label="点击表格行复制模板">
            <template #default="{ row }">
              <pre class="pointer">{{ JSON.stringify(row, null, '\t') }}</pre>
            </template>
          </ElTableColumn>
        </slot>
      </ElTable>
      <ElPagination
        v-if="showPagination"
        ref="pagination"
        class="flex-not-shrink"
        :current-page="page.page"
        :hide-on-single-page="hideOnSinglePage"
        :page-size="page.limit"
        :total="page.total"
        background
        layout="total, prev, pager, next"
        @current-change="
          curPage => {
            page.page = curPage
          }
        " />
    </div>
  </div>
</template>

<script>
  const TABLE_STATUS = {
    loading: 1,
    error: -1,
    empty: 2,
    success: 0
  }

  export default {
    name: 'PageableTable',
    inheritAttrs: false,
    props: {
      url: String,
      height: String,
      showIndex: {
        type: Boolean,
        default: true
      },
      selection: {
        type: Boolean,
        default: true
      },
      multiple: {
        type: Boolean,
        default: true
      },
      hideOnSinglePage: Boolean,
      api: Function,
      data: Array,
      selectable: Function,
      filters: Object,
      filter: Object,
      rules: {
        type: Array,
        default: () => []
      },
      model: Object,
      ascs: {
        type: String,
        default: ''
      },
      descs: {
        type: String,
        default: ''
      },
      headerBold: Boolean,
      showPagination: {
        type: Boolean,
        default: true
      },
      immediate: {
        type: Boolean,
        default: true
      }
    },
    emits: ['page-loaded'],
    data() {
      let filters = { rules: [] }
      if (this.rules && this.rules.length > 0) {
        filters.rules = this.rules
      }
      if (this.filters) {
        filters = this.filters
      }
      if (this.filter) {
        filters = Object.assign({}, filters, this.filter)
      }
      let model = {}
      if (this.model) {
        model = this.model
      }
      return {
        TABLE_STATUS: Object.freeze(TABLE_STATUS),
        tableStatus: TABLE_STATUS.empty,
        currentRow: null,
        records: [],
        page: {
          total: 0,
          page: 1,
          limit: 50,
          ascs: this.ascs,
          descs: this.descs,
          model,
          filters
        },
        sortFieldChange: false
      }
    },
    computed: {
      indexWidth() {
        const indexStr = `${(this.page.page - 1) * this.page.limit + this.records.length}`
        if (indexStr.length > 3) {
          return 60 + (indexStr.length - 3) * 10
        } else {
          return 60
        }
      },
      guard() {
        return {
          asc: this.page.ascs,
          desc: this.page.descs,
          page: this.page.page,
          model: this.page.model,
          filters: this.page.filters
        }
      }
    },
    watch: {
      url: { handler: 'reload' },
      api: { handler: 'reload' },
      data: {
        immediate: true,
        handler(newVal) {
          this.records = newVal || []
        }
      }
    },
    created() {
      this.$watch(() => this.guard, this.getPage, { deep: true, immediate: this.immediate })
    },
    methods: {
      onCurrentChange(currentRow) {
        this.currentRow = currentRow
      },
      onSortChange({ prop, order }) {
        this.sortFieldChange = true
        this.page.ascs = order === 'ascending' ? prop : ''
        this.page.descs = order === 'descending' ? prop : ''
      },
      addRule(rule) {
        this.removeRule(rule.field)
        this.page.filters.rules.push(rule)
      },
      addRules(rules) {
        rules.forEach(value => this.addRule(value))
      },
      setModelField(field, value) {
        this.$set(this.page.model, field, value)
      },
      deleteModelField(field) {
        delete this.page.model[field]
      },
      removeRule(field) {
        const rules = this.page.filters.rules
        const index = rules.findIndex(value => value.field === field)
        if (index > -1) {
          rules.splice(index, 1)
        }
      },
      addFilter({ field, op, value }) {
        this.page.filters = Object.assign({}, this.page.filters, {
          rules: [{ field, op, value }],
          op: 'and'
        })
      },
      clearFilters() {
        this.page.filters = {}
      },
      clearSelection() {
        this.$refs.table.clearSelection()
      },
      search() {
        this.page.page = 1
        this.getPage()
      },
      async getPage() {
        this.records = []
        let res
        if (this.api || this.url) {
          this.tableStatus = TABLE_STATUS.loading
          try {
            if (this.api) {
              res = await this.api({ ...this.page, page: this.page.page - 1 })
            }
          } catch (e) {
            this.tableStatus = TABLE_STATUS.error
            console.error(e)
            return
          }
        } else {
          !this.data &&
            this.$notify({
              type: 'warning',
              title: '开发提示！',
              message: 'PageableTable 请提供 url(String) 或 api(Function) 属性'
            })
          return
        }
        const { data } = res
        const { page: { size: limit, totalElements: total }, content } = data || {}
        this.page.total = total
        this.page.limit = limit
        this.records = content
        if (!content || !content.length) {
          this.tableStatus = TABLE_STATUS.empty
        } else {
          this.tableStatus = TABLE_STATUS.success
        }
        this.$refs.table?.setScrollTop(0)
        this.$emit('page-loaded', data)
      },
      async reload() {
        this.page = { ...this.$options.data.call(this).page, total: this.page.total }
      }
    }
  }
</script>

<style lang="scss">
  .pageable-table {
    @include flex-item-relative;
    height: 100%;

    .pageable-table-wrapper {
      @include flex-column;
      @include absolute-box;
    }

    .single-select-column {
      .el-radio__label {
        display: none;
      }
    }

    .el-table--border {
      .pageable-table-cell-center {
        .cell {
          padding-left: 14px;
        }
      }
    }

    .el-pagination {
      padding: 4px 10px;
      text-align: right;
      background-color: #fff;
      border: 1px solid #ebeef5;
      border-top: none;
    }

    .el-table th {
      color: rgb(0 0 0 / 0.85);
      word-break: break-word;
      background-color: #fafafa;
    }

    .table-status-icon {
      font-size: 20px;
    }

    .pageable-table-loading {
      display: inline-flex;
      align-items: center;
    }

    .pageable-table-error {
      display: inline-flex;
      align-items: center;
      color: #f00;
      border: 1px solid #fca4a4;

      &:hover {
        background-color: #fff0f0;
      }
    }
  }
</style>
