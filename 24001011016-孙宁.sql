PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
CREATE TABLE sun_user (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,              -- 登录名
  password_hash TEXT    NOT NULL,                     -- pbkdf2 哈希
  salt          TEXT    NOT NULL,                     -- 盐
  phone         TEXT    NOT NULL UNIQUE,              -- 手机号
  email         TEXT,
  avatar        TEXT    NOT NULL DEFAULT 'images/sun_avatar.svg',
  role          TEXT    NOT NULL DEFAULT 'user',      -- user / admin
  status        INTEGER NOT NULL DEFAULT 1,           -- 1 正常 0 禁用
  created_at    TEXT    NOT NULL
);
INSERT INTO sun_user VALUES(1,'admin','961fee2fd9977f431df50cc0b66fd2a123e3d0eef5eecea805bb77e47f39a7bc','sun_admin','13900000000','admin@cainiao.com','images/sun_avatar.svg','admin',1,'2026-11-01 09:00:00');
INSERT INTO sun_user VALUES(2,'sunning','cfac5eaef490fee47a253bfb44b3d27cffc92289f50e4026aa5f0c338af16ab3','sun_sunning','13800000001','sunning@cainiao.com','images/sun_avatar.svg','user',1,'2026-11-02 10:12:00');
INSERT INTO sun_user VALUES(3,'wangwei','0031ddff2ac1f4805e5ef1cf332fbad5d2dbf63e7fab42015eb728d6d1ba9c1d','sun_wangwei','13800000002','wangwei@cainiao.com','images/sun_avatar.svg','user',1,'2026-11-05 14:30:00');
INSERT INTO sun_user VALUES(4,'lina','c5b5e10752a4d001d2635c9c3cb30da421a2cb724dfe3ad5163e0708567d6698','sun_lina','13800000003','lina@cainiao.com','images/sun_avatar.svg','user',1,'2026-11-08 16:45:00');
INSERT INTO sun_user VALUES(5,'zhaolei','fb7bcf0fb18f3faea40334919dc1e48956224ebeaacdcbeba1b01ccbda27a5b1','sun_zhaolei','13800000004','zhaolei@cainiao.com','images/sun_avatar.svg','user',1,'2026-11-12 08:20:00');
INSERT INTO sun_user VALUES(6,'chenyu','3440a8db566b7c3727c6ee30912251e07f14845ca882e87bcad15aa7c93205e4','sun_chenyu','13800000005','chenyu@cainiao.com','images/sun_avatar.svg','user',1,'2026-11-18 19:05:00');
INSERT INTO sun_user VALUES(7,'liuyang','1376edc9b02f71af78475a1891e61c0ed58930792cf575b2d01a1efa20ab5747','sun_liuyang','13800000006','liuyang@cainiao.com','images/sun_avatar.svg','user',0,'2026-11-22 11:10:00');
INSERT INTO sun_user VALUES(8,'zhangmin','34257a948552b81948d199240e4dd8c5a1574ce7dedc7c8f36c0a2e4bd19dc53','sun_zhangmin','13800000007','zhangmin@cainiao.com','images/sun_avatar.svg','user',1,'2026-11-26 20:33:00');
CREATE TABLE sun_carrier (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT    NOT NULL,
  code            TEXT    NOT NULL UNIQUE,
  logo            TEXT    NOT NULL DEFAULT 'box',     -- 图标 sprite id
  category        TEXT    NOT NULL,                   -- 经济 / 特快 / 大件
  base_price      REAL    NOT NULL,                   -- 首重价（1kg 内）
  price_per_kg    REAL    NOT NULL,                   -- 续重单价
  delivery_days   INTEGER NOT NULL,                   -- 承诺时效（天）
  reputation      REAL    NOT NULL,                   -- 口碑 0~5
  fragile_support INTEGER NOT NULL DEFAULT 0,         -- 1 支持易碎品保价
  support_cities  TEXT    NOT NULL DEFAULT '全国',     -- 覆盖城市，逗号分隔
  tags            TEXT    NOT NULL DEFAULT '',
  intro           TEXT    NOT NULL DEFAULT '',
  status          INTEGER NOT NULL DEFAULT 1,
  sort            INTEGER NOT NULL DEFAULT 99,
  created_at      TEXT    NOT NULL
);
INSERT INTO sun_carrier VALUES(1,'菜鸟速递','cainiao','truck','经济',8.0,2.0,1,4.799999999999999823,1,'大连,北京,上海,杭州,广州,深圳,成都,武汉,南京,西安','次日达,阿里自营,全程可视','菜鸟自营网络，依托全国仓配一体能力，主打「次日达 + 全链路可视」，支持易碎品保价与上门揽收。',1,1,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(2,'顺丰速运','sf','plane','特快',13.0,5.0,1,4.900000000000000355,1,'全国','空运,高时效,保价','航空干线 + 自营网点，时效与口碑双高，跨省次日达覆盖率领先，适合贵重与急件。',1,2,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(3,'京东物流','jd','plane','特快',12.0,4.0,1,4.799999999999999823,1,'大连,北京,上海,杭州,广州,深圳,成都,武汉','仓配一体,京准达,送货上门','仓配一体化模式，211 限时达覆盖主要城市，大件家电送装一体。',1,3,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(4,'中通快递','zto','truck','经济',7.0,2.0,3,4.5,0,'全国','性价比,网点密集','全国网点覆盖率高，电商件性价比突出，适合非时效敏感包裹。',1,4,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(5,'圆通速递','yto','truck','经济',7.0,2.0,3,4.400000000000000356,0,'全国','电商件,价格实惠','航空 + 汽运组合网络，电商件主力承运商之一。',1,5,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(6,'韵达快递','yd','truck','经济',6.0,2.0,3,4.299999999999999823,0,'全国','低价,乡镇覆盖','价格门槛低，乡镇末端覆盖较好，适合轻小件。',1,6,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(7,'申通快递','sto','truck','经济',7.0,2.0,3,4.400000000000000356,1,'全国','经济件,可保价','经济型网络，支持基础保价服务。',1,7,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(8,'极兔速递','jt','truck','经济',6.0,1.800000000000000044,3,4.200000000000000177,0,'大连,北京,上海,杭州,广州,深圳','低价,新兴网络','新兴网络，价格优势明显，适合大批量电商包裹。',1,8,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(9,'EMS 特快','ems','plane','特快',15.0,6.0,2,4.599999999999999644,1,'全国','邮政,偏远可达','邮政体系支撑，偏远地区与乡镇可达性最好，支持全程保价。',1,9,'2026-11-01 09:00:00');
INSERT INTO sun_carrier VALUES(10,'德邦快递','db','box','大件',18.0,3.0,3,4.599999999999999644,1,'大连,北京,上海,杭州,广州,深圳,成都,武汉,南京','大件,送货上门,专业包装','专注大件与零担运输，提供专业包装与送货上楼服务。',1,10,'2026-11-01 09:00:00');
CREATE TABLE sun_order (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no         TEXT    NOT NULL UNIQUE,
  user_id          INTEGER NOT NULL,
  carrier_id       INTEGER NOT NULL,
  sender_name      TEXT    NOT NULL,
  sender_phone     TEXT    NOT NULL,
  sender_city      TEXT    NOT NULL,
  sender_address   TEXT    NOT NULL,
  receiver_name    TEXT    NOT NULL,
  receiver_phone   TEXT    NOT NULL,
  receiver_city    TEXT    NOT NULL,
  receiver_address TEXT    NOT NULL,
  weight           REAL    NOT NULL DEFAULT 1,
  goods_type       TEXT    NOT NULL DEFAULT '日用品',
  fragile          INTEGER NOT NULL DEFAULT 0,
  insure           INTEGER NOT NULL DEFAULT 0,
  price            REAL    NOT NULL DEFAULT 0,
  status           TEXT    NOT NULL DEFAULT '待揽收',   -- 待揽收 / 运输中 / 已签收 / 已取消
  remark           TEXT    NOT NULL DEFAULT '',
  created_at       TEXT    NOT NULL,
  updated_at       TEXT    NOT NULL,
  FOREIGN KEY (user_id)    REFERENCES sun_user (id),
  FOREIGN KEY (carrier_id) REFERENCES sun_carrier (id)
);
INSERT INTO sun_order VALUES(1,'CN2026120001',2,1,'孙宁','13800000001','大连','大连市示例路 10 号','王伟','13900001000','杭州','杭州市示例街 20 号',0.5,'衣物',0,1,8.0,'已签收','请工作日派送','2026-11-29 09:00:00','2026-11-29 09:00:00');
INSERT INTO sun_order VALUES(2,'CN2026120002',3,2,'孙宁','13800000001','北京','北京市示例路 11 号','李娜','13900001001','广州','广州市示例街 21 号',1.0,'文件',0,0,13.0,'运输中','请工作日派送','2026-11-30 14:07:00','2026-11-30 14:07:00');
INSERT INTO sun_order VALUES(3,'CN2026120003',4,3,'孙宁','13800000001','上海','上海市示例路 12 号','赵磊','13900001002','深圳','深圳市示例街 22 号',1.5,'数码产品',0,0,14.0,'待揽收','请工作日派送','2026-12-01 09:14:00','2026-12-01 09:14:00');
INSERT INTO sun_order VALUES(4,'CN2026120004',5,4,'孙宁','13800000001','杭州','杭州市示例路 13 号','陈雨','13900001003','成都','成都市示例街 23 号',2.0,'茶具（易碎）',1,1,9.0,'已取消','请工作日派送','2026-12-02 14:21:00','2026-12-02 14:21:00');
INSERT INTO sun_order VALUES(5,'CN2026120005',6,5,'孙宁','13800000001','广州','广州市示例路 14 号','刘洋','13900001004','武汉','武汉市示例街 24 号',3.0,'日用品',0,0,11.0,'已签收','请工作日派送','2026-12-03 09:28:00','2026-12-03 09:28:00');
INSERT INTO sun_order VALUES(6,'CN2026120006',7,6,'孙宁','13800000001','深圳','深圳市示例路 15 号','张敏','13900001005','南京','南京市示例街 25 号',5.0,'食品',0,1,14.0,'运输中','请工作日派送','2026-12-04 14:35:00','2026-12-04 14:35:00');
INSERT INTO sun_order VALUES(7,'CN2026120007',8,7,'孙宁','13800000001','成都','成都市示例路 16 号','孙宁','13900001006','西安','西安市示例街 26 号',8.0,'图书',0,0,21.0,'待揽收','请工作日派送','2026-12-05 09:42:00','2026-12-05 09:42:00');
INSERT INTO sun_order VALUES(8,'CN2026120008',2,8,'孙宁','13800000001','武汉','武汉市示例路 17 号','王伟','13900001007','大连','大连市示例街 27 号',0.5,'化妆品',0,0,6.0,'已取消','请工作日派送','2026-11-29 14:49:00','2026-11-29 14:49:00');
INSERT INTO sun_order VALUES(9,'CN2026120009',3,9,'孙宁','13800000001','南京','南京市示例路 18 号','李娜','13900001008','北京','北京市示例街 28 号',1.0,'衣物',0,0,15.0,'已签收','请工作日派送','2026-11-30 09:56:00','2026-11-30 09:56:00');
INSERT INTO sun_order VALUES(10,'CN2026120010',4,10,'孙宁','13800000001','西安','西安市示例路 19 号','赵磊','13900001009','上海','上海市示例街 29 号',1.5,'文件',0,0,19.5,'运输中','请工作日派送','2026-12-01 14:03:00','2026-12-01 14:03:00');
INSERT INTO sun_order VALUES(11,'CN2026120011',5,1,'孙宁','13800000001','大连','大连市示例路 20 号','陈雨','13900001010','杭州','杭州市示例街 30 号',2.0,'数码产品',0,1,10.0,'待揽收','请工作日派送','2026-12-02 09:10:00','2026-12-02 09:10:00');
INSERT INTO sun_order VALUES(12,'CN2026120012',6,2,'孙宁','13800000001','北京','北京市示例路 21 号','刘洋','13900001011','广州','广州市示例街 31 号',3.0,'茶具（易碎）',1,1,23.0,'已取消','请工作日派送','2026-12-03 14:17:00','2026-12-03 14:17:00');
INSERT INTO sun_order VALUES(13,'CN2026120013',7,3,'孙宁','13800000001','上海','上海市示例路 22 号','张敏','13900001012','深圳','深圳市示例街 32 号',5.0,'日用品',0,0,28.0,'已签收','请工作日派送','2026-12-04 09:24:00','2026-12-04 09:24:00');
INSERT INTO sun_order VALUES(14,'CN2026120014',8,4,'孙宁','13800000001','杭州','杭州市示例路 23 号','孙宁','13900001013','成都','成都市示例街 33 号',8.0,'食品',0,0,21.0,'运输中','请工作日派送','2026-12-05 14:31:00','2026-12-05 14:31:00');
INSERT INTO sun_order VALUES(15,'CN2026120015',2,5,'孙宁','13800000001','广州','广州市示例路 24 号','王伟','13900001014','武汉','武汉市示例街 34 号',0.5,'图书',0,0,7.0,'待揽收','请工作日派送','2026-11-29 09:38:00','2026-11-29 09:38:00');
INSERT INTO sun_order VALUES(16,'CN2026120016',3,6,'孙宁','13800000001','深圳','深圳市示例路 25 号','李娜','13900001015','南京','南京市示例街 35 号',1.0,'化妆品',0,1,6.0,'已取消','请工作日派送','2026-11-30 14:45:00','2026-11-30 14:45:00');
INSERT INTO sun_order VALUES(17,'CN2026120017',4,7,'孙宁','13800000001','成都','成都市示例路 26 号','赵磊','13900001016','西安','西安市示例街 36 号',1.5,'衣物',0,0,8.0,'已签收','请工作日派送','2026-12-01 09:52:00','2026-12-01 09:52:00');
INSERT INTO sun_order VALUES(18,'CN2026120018',5,8,'孙宁','13800000001','武汉','武汉市示例路 27 号','陈雨','13900001017','大连','大连市示例街 37 号',2.0,'文件',0,0,7.799999999999999823,'运输中','请工作日派送','2026-12-02 14:59:00','2026-12-02 14:59:00');
INSERT INTO sun_order VALUES(19,'CN2026120019',6,9,'孙宁','13800000001','南京','南京市示例路 28 号','刘洋','13900001018','北京','北京市示例街 38 号',3.0,'数码产品',0,0,27.0,'待揽收','请工作日派送','2026-12-03 09:06:00','2026-12-03 09:06:00');
INSERT INTO sun_order VALUES(20,'CN2026120020',7,10,'孙宁','13800000001','西安','西安市示例路 29 号','张敏','13900001019','上海','上海市示例街 39 号',5.0,'茶具（易碎）',1,1,30.0,'已取消','请工作日派送','2026-12-04 14:13:00','2026-12-04 14:13:00');
INSERT INTO sun_order VALUES(21,'CN2026120021',8,1,'孙宁','13800000001','大连','大连市示例路 30 号','孙宁','13900001020','杭州','杭州市示例街 40 号',8.0,'日用品',0,1,22.0,'已签收','请工作日派送','2026-12-05 09:20:00','2026-12-05 09:20:00');
INSERT INTO sun_order VALUES(22,'CN2026120022',2,2,'孙宁','13800000001','北京','北京市示例路 31 号','王伟','13900001021','广州','广州市示例街 41 号',0.5,'食品',0,0,13.0,'运输中','请工作日派送','2026-11-29 14:27:00','2026-11-29 14:27:00');
INSERT INTO sun_order VALUES(23,'CN2026120023',3,3,'孙宁','13800000001','上海','上海市示例路 32 号','李娜','13900001022','深圳','深圳市示例街 42 号',1.0,'图书',0,0,12.0,'待揽收','请工作日派送','2026-11-30 09:34:00','2026-11-30 09:34:00');
INSERT INTO sun_order VALUES(24,'CN2026120024',4,4,'孙宁','13800000001','杭州','杭州市示例路 33 号','赵磊','13900001023','成都','成都市示例街 43 号',1.5,'化妆品',0,0,8.0,'已取消','请工作日派送','2026-12-01 14:41:00','2026-12-01 14:41:00');
INSERT INTO sun_order VALUES(25,'CN2026120025',5,5,'孙宁','13800000001','广州','广州市示例路 34 号','陈雨','13900001024','武汉','武汉市示例街 44 号',2.0,'衣物',0,0,9.0,'已签收','请工作日派送','2026-12-02 09:48:00','2026-12-02 09:48:00');
INSERT INTO sun_order VALUES(26,'CN2026120026',6,6,'孙宁','13800000001','深圳','深圳市示例路 35 号','刘洋','13900001025','南京','南京市示例街 45 号',3.0,'文件',0,1,10.0,'运输中','请工作日派送','2026-12-03 14:55:00','2026-12-03 14:55:00');
INSERT INTO sun_order VALUES(27,'CN2026120027',7,7,'孙宁','13800000001','成都','成都市示例路 36 号','张敏','13900001026','西安','西安市示例街 46 号',5.0,'数码产品',0,0,15.0,'待揽收','请工作日派送','2026-12-04 09:02:00','2026-12-04 09:02:00');
INSERT INTO sun_order VALUES(28,'CN2026120028',8,8,'孙宁','13800000001','武汉','武汉市示例路 37 号','孙宁','13900001027','大连','大连市示例街 47 号',8.0,'茶具（易碎）',1,1,18.60000000000000143,'已取消','请工作日派送','2026-12-05 14:09:00','2026-12-05 14:09:00');
INSERT INTO sun_order VALUES(29,'CN2026120029',2,9,'孙宁','13800000001','南京','南京市示例路 38 号','王伟','13900001028','北京','北京市示例街 48 号',0.5,'日用品',0,0,15.0,'已签收','请工作日派送','2026-11-29 09:16:00','2026-11-29 09:16:00');
INSERT INTO sun_order VALUES(30,'CN2026120030',3,10,'孙宁','13800000001','西安','西安市示例路 39 号','李娜','13900001029','上海','上海市示例街 49 号',1.0,'食品',0,0,18.0,'运输中','请工作日派送','2026-11-30 14:23:00','2026-11-30 14:23:00');
CREATE TABLE sun_station (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  city          TEXT    NOT NULL,
  district      TEXT    NOT NULL,
  address       TEXT    NOT NULL,
  phone         TEXT    NOT NULL,
  business_hours TEXT   NOT NULL DEFAULT '08:00-20:00',
  lng           REAL    NOT NULL DEFAULT 0,
  lat           REAL    NOT NULL DEFAULT 0,
  status        INTEGER NOT NULL DEFAULT 1
);
INSERT INTO sun_station VALUES(1,'菜鸟驿站·大连软件园店','大连','甘井子区','软件园路 8 号 3 号楼 1 层','0411-88001101','08:00-21:00',121.5311999999999984,38.88709999999999666,1);
INSERT INTO sun_station VALUES(2,'菜鸟驿站·大连星海广场店','大连','沙河口区','中山路 572 号星海广场 B1','0411-88001102','08:30-20:30',121.5892000000000052,38.87919999999999731,1);
INSERT INTO sun_station VALUES(3,'菜鸟驿站·北京中关村店','北京','海淀区','中关村大街 27 号 1 层','010-66001103','08:00-20:00',116.3164000000000015,39.9836000000000027,1);
INSERT INTO sun_station VALUES(4,'菜鸟驿站·北京望京店','北京','朝阳区','望京街 10 号院 2 号楼','010-66001104','07:30-21:30',116.4813000000000045,39.99680000000000035,1);
INSERT INTO sun_station VALUES(5,'菜鸟驿站·上海张江店','上海','浦东新区','张江路 88 号 1 层','021-58001105','08:00-20:30',121.5991999999999962,31.204699999999999,1);
INSERT INTO sun_station VALUES(6,'菜鸟驿站·杭州西溪店','杭州','西湖区','文一西路 969 号 1 层','0571-88001106','08:00-21:00',120.072100000000006,30.28709999999999881,1);
INSERT INTO sun_station VALUES(7,'菜鸟驿站·广州天河店','广州','天河区','天河路 208 号 1 层','020-38001107','08:30-21:00',113.3301000000000016,23.136099999999999,1);
INSERT INTO sun_station VALUES(8,'菜鸟驿站·深圳南山店','深圳','南山区','科技园南路 18 号 1 层','0755-88001108','08:00-22:00',113.941199999999995,22.53170000000000072,1);
INSERT INTO sun_station VALUES(9,'菜鸟驿站·成都高新店','成都','高新区','天府大道中段 666 号 1 层','028-88001109','08:00-20:30',104.0657000000000068,30.56779999999999831,1);
INSERT INTO sun_station VALUES(10,'菜鸟驿站·武汉光谷店','武汉','洪山区','珞喻路 1037 号 1 层','027-88001110','08:00-21:00',114.4102000000000032,30.52110000000000056,1);
INSERT INTO sun_station VALUES(11,'菜鸟驿站·南京新街口店','南京','秦淮区','中山南路 88 号 1 层','025-88001111','08:30-20:30',118.7788999999999931,32.04120000000000346,1);
INSERT INTO sun_station VALUES(12,'菜鸟驿站·西安高新店','西安','雁塔区','高新路 25 号 1 层','029-88001112','08:00-20:00',108.8740999999999986,34.21889999999999788,1);
CREATE TABLE sun_track (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no    TEXT    NOT NULL,
  node_desc   TEXT    NOT NULL,
  node_city   TEXT    NOT NULL,
  node_time   TEXT    NOT NULL,
  node_status TEXT    NOT NULL DEFAULT 'done'          -- done / current
);
INSERT INTO sun_track VALUES(1,'CN2026120001','【大连】快递员已揽收，包裹进入分拨中心','大连','2026-11-29 09:00:00','done');
INSERT INTO sun_track VALUES(2,'CN2026120001','包裹已发出，正在前往 杭州 转运中心','大连','2026-11-29 14:00:00','done');
INSERT INTO sun_track VALUES(3,'CN2026120001','到达【杭州转运中心】，准备派送','杭州','2026-11-30 03:00:00','done');
INSERT INTO sun_track VALUES(4,'CN2026120001','快件已签收，签收人：王伟（本人）','杭州','2026-11-30 15:00:00','current');
INSERT INTO sun_track VALUES(5,'CN2026120002','【北京】快递员已揽收，包裹进入分拨中心','北京','2026-11-30 14:07:00','done');
INSERT INTO sun_track VALUES(6,'CN2026120002','包裹已发出，正在前往 广州 转运中心','北京','2026-11-30 19:07:00','done');
INSERT INTO sun_track VALUES(7,'CN2026120002','到达【广州转运中心】，准备派送','广州','2026-12-01 08:07:00','current');
INSERT INTO sun_track VALUES(8,'CN2026120005','【广州】快递员已揽收，包裹进入分拨中心','广州','2026-12-03 09:28:00','done');
INSERT INTO sun_track VALUES(9,'CN2026120005','包裹已发出，正在前往 武汉 转运中心','广州','2026-12-03 14:28:00','done');
INSERT INTO sun_track VALUES(10,'CN2026120005','到达【武汉转运中心】，准备派送','武汉','2026-12-04 03:28:00','done');
INSERT INTO sun_track VALUES(11,'CN2026120005','快件已签收，签收人：刘洋（本人）','武汉','2026-12-04 15:28:00','current');
INSERT INTO sun_track VALUES(12,'CN2026120006','【深圳】快递员已揽收，包裹进入分拨中心','深圳','2026-12-04 14:35:00','done');
INSERT INTO sun_track VALUES(13,'CN2026120006','包裹已发出，正在前往 南京 转运中心','深圳','2026-12-04 19:35:00','done');
INSERT INTO sun_track VALUES(14,'CN2026120006','到达【南京转运中心】，准备派送','南京','2026-12-05 08:35:00','current');
INSERT INTO sun_track VALUES(15,'CN2026120009','【南京】快递员已揽收，包裹进入分拨中心','南京','2026-11-30 09:56:00','done');
INSERT INTO sun_track VALUES(16,'CN2026120009','包裹已发出，正在前往 北京 转运中心','南京','2026-11-30 14:56:00','done');
INSERT INTO sun_track VALUES(17,'CN2026120009','到达【北京转运中心】，准备派送','北京','2026-12-01 03:56:00','done');
INSERT INTO sun_track VALUES(18,'CN2026120009','快件已签收，签收人：李娜（本人）','北京','2026-12-01 15:56:00','current');
INSERT INTO sun_track VALUES(19,'CN2026120010','【西安】快递员已揽收，包裹进入分拨中心','西安','2026-12-01 14:03:00','done');
INSERT INTO sun_track VALUES(20,'CN2026120010','包裹已发出，正在前往 上海 转运中心','西安','2026-12-01 19:03:00','done');
INSERT INTO sun_track VALUES(21,'CN2026120010','到达【上海转运中心】，准备派送','上海','2026-12-02 08:03:00','current');
INSERT INTO sun_track VALUES(22,'CN2026120013','【上海】快递员已揽收，包裹进入分拨中心','上海','2026-12-04 09:24:00','done');
INSERT INTO sun_track VALUES(23,'CN2026120013','包裹已发出，正在前往 深圳 转运中心','上海','2026-12-04 14:24:00','done');
INSERT INTO sun_track VALUES(24,'CN2026120013','到达【深圳转运中心】，准备派送','深圳','2026-12-05 03:24:00','done');
INSERT INTO sun_track VALUES(25,'CN2026120013','快件已签收，签收人：张敏（本人）','深圳','2026-12-05 15:24:00','current');
INSERT INTO sun_track VALUES(26,'CN2026120014','【杭州】快递员已揽收，包裹进入分拨中心','杭州','2026-12-05 14:31:00','done');
INSERT INTO sun_track VALUES(27,'CN2026120014','包裹已发出，正在前往 成都 转运中心','杭州','2026-12-05 19:31:00','done');
INSERT INTO sun_track VALUES(28,'CN2026120014','到达【成都转运中心】，准备派送','成都','2026-12-06 08:31:00','current');
INSERT INTO sun_track VALUES(29,'CN2026120017','【成都】快递员已揽收，包裹进入分拨中心','成都','2026-12-01 09:52:00','done');
INSERT INTO sun_track VALUES(30,'CN2026120017','包裹已发出，正在前往 西安 转运中心','成都','2026-12-01 14:52:00','done');
INSERT INTO sun_track VALUES(31,'CN2026120017','到达【西安转运中心】，准备派送','西安','2026-12-02 03:52:00','done');
INSERT INTO sun_track VALUES(32,'CN2026120017','快件已签收，签收人：赵磊（本人）','西安','2026-12-02 15:52:00','current');
INSERT INTO sun_track VALUES(33,'CN2026120018','【武汉】快递员已揽收，包裹进入分拨中心','武汉','2026-12-02 14:59:00','done');
INSERT INTO sun_track VALUES(34,'CN2026120018','包裹已发出，正在前往 大连 转运中心','武汉','2026-12-02 19:59:00','done');
INSERT INTO sun_track VALUES(35,'CN2026120018','到达【大连转运中心】，准备派送','大连','2026-12-03 08:59:00','current');
INSERT INTO sun_track VALUES(36,'CN2026120021','【大连】快递员已揽收，包裹进入分拨中心','大连','2026-12-05 09:20:00','done');
INSERT INTO sun_track VALUES(37,'CN2026120021','包裹已发出，正在前往 杭州 转运中心','大连','2026-12-05 14:20:00','done');
INSERT INTO sun_track VALUES(38,'CN2026120021','到达【杭州转运中心】，准备派送','杭州','2026-12-06 03:20:00','done');
INSERT INTO sun_track VALUES(39,'CN2026120021','快件已签收，签收人：孙宁（本人）','杭州','2026-12-06 15:20:00','current');
INSERT INTO sun_track VALUES(40,'CN2026120022','【北京】快递员已揽收，包裹进入分拨中心','北京','2026-11-29 14:27:00','done');
INSERT INTO sun_track VALUES(41,'CN2026120022','包裹已发出，正在前往 广州 转运中心','北京','2026-11-29 19:27:00','done');
INSERT INTO sun_track VALUES(42,'CN2026120022','到达【广州转运中心】，准备派送','广州','2026-11-30 08:27:00','current');
INSERT INTO sun_track VALUES(43,'CN2026120025','【广州】快递员已揽收，包裹进入分拨中心','广州','2026-12-02 09:48:00','done');
INSERT INTO sun_track VALUES(44,'CN2026120025','包裹已发出，正在前往 武汉 转运中心','广州','2026-12-02 14:48:00','done');
INSERT INTO sun_track VALUES(45,'CN2026120025','到达【武汉转运中心】，准备派送','武汉','2026-12-03 03:48:00','done');
INSERT INTO sun_track VALUES(46,'CN2026120025','快件已签收，签收人：陈雨（本人）','武汉','2026-12-03 15:48:00','current');
INSERT INTO sun_track VALUES(47,'CN2026120026','【深圳】快递员已揽收，包裹进入分拨中心','深圳','2026-12-03 14:55:00','done');
INSERT INTO sun_track VALUES(48,'CN2026120026','包裹已发出，正在前往 南京 转运中心','深圳','2026-12-03 19:55:00','done');
INSERT INTO sun_track VALUES(49,'CN2026120026','到达【南京转运中心】，准备派送','南京','2026-12-04 08:55:00','current');
INSERT INTO sun_track VALUES(50,'CN2026120029','【南京】快递员已揽收，包裹进入分拨中心','南京','2026-11-29 09:16:00','done');
INSERT INTO sun_track VALUES(51,'CN2026120029','包裹已发出，正在前往 北京 转运中心','南京','2026-11-29 14:16:00','done');
INSERT INTO sun_track VALUES(52,'CN2026120029','到达【北京转运中心】，准备派送','北京','2026-11-30 03:16:00','done');
INSERT INTO sun_track VALUES(53,'CN2026120029','快件已签收，签收人：王伟（本人）','北京','2026-11-30 15:16:00','current');
INSERT INTO sun_track VALUES(54,'CN2026120030','【西安】快递员已揽收，包裹进入分拨中心','西安','2026-11-30 14:23:00','done');
INSERT INTO sun_track VALUES(55,'CN2026120030','包裹已发出，正在前往 上海 转运中心','西安','2026-11-30 19:23:00','done');
INSERT INTO sun_track VALUES(56,'CN2026120030','到达【上海转运中心】，准备派送','上海','2026-12-01 08:23:00','current');
CREATE TABLE sun_notice (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT NOT NULL,
  content    TEXT NOT NULL,
  created_at TEXT NOT NULL
);
INSERT INTO sun_notice VALUES(1,'双十二寄件节','12 月 1 日 - 12 月 12 日，菜鸟速递首重 8 元起，满 3 单再减 5 元。','2026-12-01 09:00:00');
INSERT INTO sun_notice VALUES(2,'春节不打烊','春节期间菜鸟速递全国 200 城正常揽派，时效详见服务公告。','2026-11-28 10:00:00');
INSERT INTO sun_notice VALUES(3,'易碎品保价升级','易碎品保价费率下调至 0.3%，破损全额赔付。','2026-11-27 15:30:00');
INSERT INTO sun_notice VALUES(4,'新增 12 城次日达','大连、珠海、南通等 12 城开通次日达服务。','2026-11-30 11:20:00');
INSERT INTO sun_notice VALUES(5,'绿色包装计划','使用可循环包装箱，每单可减免 1 元包装费。','2026-11-29 16:40:00');
INSERT INTO sun_notice VALUES(6,'网点服务时间调整','部分高校网点寒假期间调整为 10:00-18:00。','2026-12-02 08:15:00');
INSERT INTO sqlite_sequence VALUES('sun_user',8);
INSERT INTO sqlite_sequence VALUES('sun_carrier',10);
INSERT INTO sqlite_sequence VALUES('sun_station',12);
INSERT INTO sqlite_sequence VALUES('sun_notice',6);
INSERT INTO sqlite_sequence VALUES('sun_order',30);
INSERT INTO sqlite_sequence VALUES('sun_track',56);
CREATE INDEX idx_sun_order_user    ON sun_order (user_id);
CREATE INDEX idx_sun_order_status  ON sun_order (status);
CREATE INDEX idx_sun_order_created ON sun_order (created_at);
CREATE INDEX idx_sun_track_no      ON sun_track (order_no);
CREATE INDEX idx_sun_carrier_cat   ON sun_carrier (category);
COMMIT;
