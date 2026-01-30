<!-- KeyBoard.vue -->
<template>
  <div class="key-board-wrap">
    <!-- 🔹 新增：输入预览区域 -->
    <div v-if="showPreview" class="keyboard-preview">输入值：{{ internalInput }}</div>

    <!-- 虚拟键盘容器 -->
    <div :class="keyboardClass" class="hg-theme-default hg-layout-default"></div>
  </div>
</template>

<script setup>
import Keyboard from 'simple-keyboard'
import 'simple-keyboard/build/css/index.css'
import { ref, onMounted, onUnmounted, watch } from 'vue'

defineOptions({
  name: 'KeyBoard'
})

const props = defineProps({
  keyboardClass: {
    type: String,
    default: 'simple-keyboard'
  },
  modelValue: {
    // 👈 支持 v-model
    type: String,
    default: ''
  },
  showPreview: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'onKeyPress', 'onClose'])

// 内部输入值（响应式）
const internalInput = ref(props.modelValue)

// 键盘实例
let keyboardInstance = null

// 布局和显示配置（保持不变）
const englishLayout = {
  default: [
    '` 1 2 3 4 5 6 7 8 9 0 - = {bksp}',
    '{tab} q w e r t y u i o p [ ] \\',
    "{lock} a s d f g h j k l ; ' {enter}",
    '{shift} z x c v b n m , . / {clear}',
    '{change} {space} {close}'
  ],
  shift: [
    '~ ! @ # $ % ^ & * ( ) _ + {bksp}',
    '{tab} Q W E R T Y U I O P { } |',
    '{lock} A S D F G H J K L : " {enter}',
    '{shift} Z X C V B N M < > ? {clear}',
    '{change} {space} {close}'
  ]
}

const displayDefault = {
  '{bksp}': '⌫',
  '{lock}': '⇪',
  '{enter}': '↵',
  '{tab}': '↹',
  '{shift}': '⇧',
  '{change}': '中/英',
  '{space}': ' ',
  '{clear}': '清空',
  '{close}': '关闭'
}

// 同步 props.modelValue 变化到内部状态
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal !== internalInput.value) {
      internalInput.value = newVal
      if (keyboardInstance) {
        keyboardInstance.setInput(newVal)
      }
    }
  }
)

// 同步 internalInput 到父组件（实现 v-model）
watch(internalInput, (newVal) => {
  emit('update:modelValue', newVal)
})

const onChange = (input) => {
  internalInput.value = input
}

const onKeyPress = (button) => {
  if (!keyboardInstance) return

  if (button === '{close}') {
    emit('onClose')
    return
  }

  if (button === '{clear}') {
    keyboardInstance.clearInput()
    internalInput.value = ''
    return
  }

  if (button === '{shift}' || button === '{lock}') {
    handleShift()
    return
  }

  emit('onKeyPress', button)
}

const handleShift = () => {
  const current = keyboardInstance.options.layoutName
  const next = current === 'default' ? 'shift' : 'default'
  keyboardInstance.setOptions({ layoutName: next })
}

onMounted(() => {
  keyboardInstance = new Keyboard(`.${props.keyboardClass}`, {
    onChange,
    onKeyPress,
    layout: englishLayout,
    display: displayDefault,
    buttonTheme: [
      { class: 'hg-red', buttons: '{close}' },
      { class: 'change', buttons: '{change}' }
    ]
  })

  // 初始化输入值
  keyboardInstance.setInput(internalInput.value)
})

onUnmounted(() => {
  if (keyboardInstance) {
    keyboardInstance.destroy()
    keyboardInstance = null
  }
})
</script>

<style lang="scss" scoped>
.key-board-wrap {
  width: 100%;
  height: 100%;
  background: rgba(1, 1, 1, 0.3);
  position: fixed;
  bottom: 0;
  z-index: 11001;
  padding-top: 10px;
}

/* 🔹 预览区域样式 */
.keyboard-preview {
  position: absolute;
  bottom: 230px;
  padding: 5px 15px;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
  min-height: 40px;
  word-break: break-all;
}
</style>

<style lang="scss">
/* 全局键盘样式（不加 scoped） */
.hg-theme-default {
  width: 100% !important;
  position: fixed;
  bottom: 0;
  z-index: 1100;

  .hg-button {
    color: #000 !important;
    font-size: 14px;
    font-weight: bold;
  }

  .hg-red {
    background: #db3e5d !important;
    color: white !important;
  }

  .change {
    max-width: 100px !important;
  }
}
</style>
