<template>
  <ElCard class="count-card" :body-style="{ padding: '0px' }" shadow="always">
    <div class="grid-content" :class="className">
      <ElIcon class="grid-con-icon">
        <slot name="icon">
          <Tickets />
        </slot>
      </ElIcon>
      <div class="grid-cont-right">
        <div class="grid-num">{{ count }}</div>
        <div>{{ cardLabel }}</div>
      </div>
    </div>
  </ElCard>
</template>

<script>
  export default {
    name: 'CountCard',
    props: {
      cardLabel: String,
      className: String,
      count: Number
    }
  }
</script>

<style lang="scss">
  .count-card {
    border: 1px solid #1b3a5b;
    background-color: #0a1f35;
    
    .el-card__body {
        background-color: #0a1f35;
    }

    .grid-content {
      display: flex;
      align-items: center;
      height: 100px;
    }

    .grid-cont-right {
      flex: 1;
      color: #a0cfff;
      font-size: 14px;
      text-align: center;
    }

    .grid-num {
      font-weight: bold;
      font-size: 30px;
      text-shadow: 0 0 10px rgba(0, 242, 255, 0.3);
    }

    .grid-con-icon {
      width: 100px;
      height: 100px;
      color: #fff;
      font-size: 50px;
      line-height: 100px;
      text-align: center;
    }

    .grid-con-1 .grid-con-icon {
      background: rgba(45, 140, 240, 0.2);
      color: rgb(45 140 240);
      box-shadow: inset 0 0 20px rgba(45, 140, 240, 0.2);
    }

    .grid-con-1 .grid-num {
      color: rgb(45 140 240);
    }

    .grid-con-2 .grid-con-icon {
      background: rgba(100, 213, 114, 0.2);
      color: rgb(100 213 114);
      box-shadow: inset 0 0 20px rgba(100, 213, 114, 0.2);
    }

    .grid-con-2 .grid-num {
      color: rgb(100 213 114);
    }

    .grid-con-3 .grid-con-icon {
      background: rgba(242, 94, 67, 0.2);
      color: rgb(242 94 67);
      box-shadow: inset 0 0 20px rgba(242, 94, 67, 0.2);
    }

    .grid-con-3 .grid-num {
      color: rgb(242 94 67);
    }
  }
</style>
