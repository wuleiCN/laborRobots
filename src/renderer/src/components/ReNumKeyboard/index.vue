<template>
  <div class="numKeyboard-wrap">
    <div class="numKeyboard">
      <span class="key-item" @click="handleClick(1)">1</span>
      <span class="key-item" @click="handleClick(2)">2</span>
      <span class="key-item" @click="handleClick(3)">3</span>
      <span class="key-item" @click="handleClick(4)">4</span>
      <span class="key-item" @click="handleClick(5)">5</span>
      <span class="key-item" @click="handleClick(6)">6</span>
      <span class="key-item" @click="handleClick(7)">7</span>
      <span class="key-item" @click="handleClick(8)">8</span>
      <span class="key-item" @click="handleClick(9)">9</span>
      <span class="key-item key-item-ok" @click="handleClick('ok')">确认</span>
      <span class="key-item" @click="handleClick(0)">0</span>
      <span style="background: red; color: #fff" class="key-item" @click="handleClick('del')">
        删除
      </span>
    </div>
  </div>
</template>
<script setup>
const emit = defineEmits(['keyVal'])

const handleClick = (val) => {
  emit('keyVal', val)
}
</script>
<style lang="scss" scoped>
.numKeyboard-wrap {
  position: fixed;
  z-index: 10000;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  .numKeyboard {
    padding: 15px 0;
    border-radius: 15px;
    background: #fcefdd;
    position: absolute;
    top: 31%;
    left: 40%;
    z-index: 11000;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    width: 250px;
    span {
      display: inline-block;
      margin: 10px;
      width: 50px;
      height: 50px;
      background: #fff;
      text-align: center;
      line-height: 50px;
      color: #000;
      font-size: 18px;
      font-weight: 550;
      border-radius: 5px;
      box-shadow: inset 0px -1.5px 2px 1px #a7a0a0;
    }
    span:active {
      background: #c1b9b9;
    }
    .key-item-ok {
      color: #fff;
      background: #ff8d1a;
    }
  }
}
</style>
