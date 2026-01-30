/**
 * 验证表单数据
 * @param form   表单数据
 * @param rules  校验规则
 */
import { showFail } from '../components/ReToast/toast.js'

export function validate(form, rules) {
  for (const key in rules) {
    const ruleList = rules[key]
    const value = form[key]

    for (let i = 0; i < ruleList.length; i++) {
      const rule = ruleList[i]

      // ✅ 单独处理 required
      if (rule.required) {
        // 认为空字符串、null、undefined 是“未填写”，但 0 和 false 是有效值
        if (value === '' || value == null) {
          showFail(rule.message)
          return false
        }
      }

      // 处理 pattern（如果有）
      if (rule.pattern) {
        const reg = new RegExp(rule.pattern)
        const strValue = value == null ? '' : String(value)
        if (!reg.test(strValue)) {
          showFail(rule.message)
          return false
        }
      }
    }
  }
  return true
}
