/** @format */
import { ElMessage } from 'element-plus'

let idCardInfo = null
let sdkLoaded = false
let initSuccess = false
let lastStatusCode = -100
let StatusCode = null
export const readCard = () => {
  sdkLoaded = !!(
    window.setAppId &&
    window.readSetting &&
    window.startReadCard &&
    window.stopReadCard &&
    window.StatusCodeEnum
  )
  console.log('SDK加载状态:', sdkLoaded ? '成功' : '失败')
  ElMessage.success(sdkLoaded ? '成功' : '失败')
  if (sdkLoaded) {
    StatusCode = window.StatusCodeEnum()
    if (lastStatusCode == StatusCode.ININ_ING.code) {
      console.log('---初始化中---')
      return
    }

    if (initSuccess) {
      ElMessage.success('已经初始化过了')
      return
    }

    // 设置APPID  APPID联系我司商务获取
    setAppId('LVFPFLNPWKA4')

    // 设置参数
    readSetting({
      decodeImageType: 'dn1', // dn0: 无照片   dn1: 平台解码照片
      readCardType: 1, // 1：USB
      openLocalCache: true, // 是否开启本地缓存
      ipPortArray: [
        {
          address: 'wss://epassport.sfzydq.com',
          port: 443,
          canUse: true
        }
      ]
    })
    // 连接蓝牙并开始读卡
    startReadCard(function (code, msg, value, cardType) {
      let code_msg = 'code：' + code + '\n' + 'msg：' + msg
      ElMessage.error('code：' + code + '\n' + 'msg：' + msg)
      console.log('code_msg', code_msg)
      lastStatusCode = code
      switch (code) {
        case StatusCode.ININ_ING.code: // 初始化中
          console.log('初始化中')
          break
        case StatusCode.ININ_OK.code: // 初始化成功
          initSuccess = true
          console.log('初始化成功')
          break
        case StatusCode.ININ_FAILE.code: // 初始化失败
          initSuccess = false
          console.log('初始化失败', msg)
          break
        case StatusCode.FIND_CARD_START.code: // 开始寻卡
          console.log('开始寻卡')
          break
        case StatusCode.FIND_CARD_SUCCESS.code: // 寻卡成功
          console.log('寻卡成功')
          break
        case StatusCode.READCARD_START.code: // 解码中
          console.log('解码中,请勿移动卡片')
          break
        case StatusCode.READCARD_SUCCESS.code: // 解码成功
          console.log('解码成功')
          try {
            let str = ''
            switch (cardType) {
              case StatusCode.CARD_IC.code: // IC卡
                console.log('IC卡:', value)
                break
              case StatusCode.CARD_IDCARD.code: // 身份证
                idCardInfo = JSON.parse(value)

                if (idCardInfo.image != null && idCardInfo.image != '') {
                  // str += '<img src=" ' + idCardInfo.image + '"></img><br/>';
                }

                switch (idCardInfo.type) {
                  case 1080:
                    str += '中国居民身份证<br/>'
                    str += '姓名：' + idCardInfo.name + '<br/>'
                    str += '性别：' + idCardInfo.sex + '<br/>'
                    str += '民族：' + idCardInfo.nation + '<br/>'
                    str += '出生日期：' + idCardInfo.birthday + '<br/>'
                    str += '住址：' + idCardInfo.address + '<br/>'
                    str += '身份证号码：' + idCardInfo.id + '<br/>'
                    str += '签发机关：' + idCardInfo.issue + '<br/>'
                    str += '有效期限：' + idCardInfo.startDate + '-' + idCardInfo.endDate + '<br/>'
                    break
                  case 1081:
                    str += '新版外国永久居住证<br/>'
                    str += '中文姓名：' + idCardInfo.nameChinese + '<br/>'
                    str += '英文姓名：' + idCardInfo.nameEnglish + '<br/>'
                    str += '性别：' + idCardInfo.sex + '<br/>'
                    str += '出生日期：' + idCardInfo.birthday + '<br/>'
                    str += '国籍：' + idCardInfo.nationlity + '<br/>'
                    str += '证件号码：' + idCardInfo.id + '<br/>'
                    str += '有效期限：' + idCardInfo.startDate + '-' + idCardInfo.endDate + '<br/>'

                    str += '换证次数：' + idCardInfo.renewalNumber + '<br/>'
                    str += '签发机关：' + idCardInfo.issue + '<br/>'
                    str += '卡类型：' + idCardInfo.cardType + '<br/>'
                    str += '卡版本号：' + idCardInfo.cardVersion + '<br/>'
                    str += '既往版本证件号码关联项：' + idCardInfo.historicalNumber + '<br/>'
                    break
                  case 1082:
                    str += '港澳台居住证<br/>'
                    str += '姓名：' + idCardInfo.name + '<br/>'
                    str += '性别：' + idCardInfo.sex + '<br/>'
                    str += '民族：' + idCardInfo.nation + '<br/>'
                    str += '出生日期：' + idCardInfo.birthday + '<br/>'
                    str += '住址：' + idCardInfo.address + '<br/>'
                    str += '身份证号码：' + idCardInfo.id + '<br/>'
                    str += '签发机关：' + idCardInfo.issue + '<br/>'
                    str += '有效期限：' + idCardInfo.startDate + '-' + idCardInfo.endDate + '<br/>'
                    str += '通行证号码：' + idCardInfo.passCheckId + '<br/>'
                    str += '签发次数：' + idCardInfo.issuesNumber + '<br/>'
                    break
                  case 1083:
                    str += '旧版外国永久居住证<br/>'
                    str += '中文姓名：' + idCardInfo.nameChinese + '<br/>'
                    str += '英文姓名：' + idCardInfo.nameEnglish + '<br/>'
                    str += '性别：' + idCardInfo.sex + '<br/>'
                    str += '出生日期：' + idCardInfo.birthday + '<br/>'
                    str += '国籍：' + idCardInfo.nationlity + '<br/>'
                    str += '证件号码：' + idCardInfo.id + '<br/>'
                    str += '有效期限：' + idCardInfo.startDate + '-' + idCardInfo.endDate + '<br/>'

                    str += '换证次数：' + idCardInfo.renewalNumber + '<br/>'
                    str += '签发机关：' + idCardInfo.issue + '<br/>'
                    str += '卡类型：' + idCardInfo.cardType + '<br/>'
                    str += '卡版本号：' + idCardInfo.cardVersion + '<br/>'
                    str += '既往版本证件号码关联项：' + idCardInfo.historicalNumber + '<br/>'
                    break
                  default:
                    break
                }

                str += '读卡耗时：' + idCardInfo.distime + 'ms<br/>'
                console.log('info===>', str)
                return str
            }
          } catch (error) {
            console.log('异常', error)
          }
          break
        case StatusCode.READCARD_FAILE.code: // 解码失败
          console.log('解码失败，请重新放卡', msg)
          break
      }
    })
  }
}
export default readCard
