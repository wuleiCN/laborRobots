// dict.js
// 定义工种编码的数组（每个元素为 { value, label } 键值对）
const workTypeList = [
  { value: '010', label: '砌筑工' },
  { value: '020', label: '钢筋工' },
  { value: '030', label: '架子工' },
  { value: '040', label: '混凝土工' },
  { value: '050', label: '模板工' },
  { value: '060', label: '机械设备安装工' },
  { value: '070', label: '通风工' },
  { value: '080', label: '安装起重工' },
  { value: '090', label: '安装钳工' },
  { value: '100', label: '电气设备安装调试工' },
  { value: '110', label: '管道工' },
  { value: '120', label: '变电安装工' },
  { value: '130', label: '建筑电工' },
  { value: '140', label: '司泵工' },
  { value: '150', label: '挖掘铲运和桩工机械司机' },
  { value: '160', label: '桩机操作工' },
  { value: '170', label: '起重信号工' },
  { value: '180', label: '建筑起重机械安装拆卸工' },
  { value: '190', label: '装饰装修工' },
  { value: '200', label: '室内成套设施安装工' },
  { value: '210', label: '建筑门窗幕墙安装工' },
  { value: '220', label: '幕墙制作工' },
  { value: '230', label: '防水工' },
  { value: '240', label: '木工' },
  { value: '250', label: '石工' },
  { value: '270', label: '电焊工' },
  { value: '280', label: '爆破工' },
  { value: '290', label: '除尘工' },
  { value: '300', label: '测量放线工' },
  { value: '310', label: '线路架设工' },
  { value: '320', label: '古建筑传统石工' },
  { value: '330', label: '古建筑传统瓦工' },
  { value: '340', label: '古建筑传统彩画工' },
  { value: '350', label: '古建筑传统木工' },
  { value: '360', label: '古建筑传统油工' },
  { value: '380', label: '金属工' },
  { value: '390', label: '杂工' },
  { value: '800', label: '特种工' },
  { value: '900', label: '管理人员' },
  { value: '1000', label: '其它' }
]

// 政治面貌字典（value: 编码，label: 政治面貌名称）
const politicalStatusList = [
  { value: '01', label: '中共党员' },
  { value: '02', label: '中共预备党员' },
  { value: '03', label: '共青团员' },
  { value: '04', label: '民革党员' },
  { value: '05', label: '民盟盟员' },
  { value: '06', label: '民建会员' },
  { value: '07', label: '民进会员' },
  { value: '08', label: '农工党党员' },
  { value: '09', label: '致公党党员' },
  { value: '10', label: '九三学社社员' },
  { value: '11', label: '台盟盟员' },
  { value: '12', label: '无党派人士' },
  { value: '13', label: '群众' }
]

// 文化程度字典（value: 编码，label: 文化程度名称）
const educationLevelList = [
  { value: '01', label: '小学' },
  { value: '02', label: '初中' },
  { value: '03', label: '高中' },
  { value: '04', label: '中专' },
  { value: '05', label: '大专' },
  { value: '06', label: '本科' },
  { value: '07', label: '硕士' },
  { value: '08', label: '博士' },
  { value: '99', label: '其他' }
]
// 岗位类型字典（value: 编码，label: 岗位类型名称）
const postTypeList = [
  { value: '1001', label: '总监理工程师' },
  { value: '1002', label: '副总监理工程师' },
  { value: '1003', label: '安全监理工程师' },
  { value: '1004', label: '专业监理工程师' },
  { value: '1005', label: '监理工程师' },
  { value: '1006', label: '监理员' },
  { value: '1007', label: '监理安全员' },
  { value: '1008', label: '项目总工程师' },
  { value: '1009', label: '项目经理' },
  { value: '1010', label: '工程经理' },
  { value: '1011', label: '项目技术负责人' },
  { value: '1012', label: '项目工程师' },
  { value: '1013', label: '项目管理员' },
  { value: '1014', label: '项目副经理' },
  { value: '1015', label: '项目总监' },
  { value: '1016', label: '施工员' },
  { value: '1017', label: '质量员' },
  { value: '1018', label: '安全员' },
  { value: '1019', label: '标准员' },
  { value: '1020', label: '材料员' },
  { value: '1021', label: '机械员' },
  { value: '1022', label: '劳务员' },
  { value: '1023', label: '资料员' },
  { value: '1024', label: '总监理工程师代表' },
  { value: '1025', label: '测量员' },
  { value: '1026', label: '试验员' },
  { value: '1027', label: '造价员' },
  { value: '1028', label: '质量负责人' },
  { value: '1029', label: '安全负责人' },
  { value: '1030', label: '技术负责人' },
  { value: '1031', label: '生产经理' },
  { value: '1032', label: '物资材料工程师' },
  { value: '1099', label: '其他' }
]

// 导出数组，供其他模块引用
export { workTypeList, educationLevelList, politicalStatusList, postTypeList }
