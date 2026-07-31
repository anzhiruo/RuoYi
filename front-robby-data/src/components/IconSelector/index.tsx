import {
  ApartmentOutlined, AppstoreOutlined, AuditOutlined, BankOutlined, BarChartOutlined,
  BellOutlined, BookOutlined, BugOutlined, BuildOutlined, CalendarOutlined,
  CameraOutlined, CarOutlined, CheckCircleOutlined, ClockCircleOutlined, CloudOutlined,
  CodeOutlined, CoffeeOutlined, CompassOutlined, ContainerOutlined, ControlOutlined,
  CopyOutlined, CopyrightOutlined, CreditCardOutlined, CrownOutlined, CustomerServiceOutlined,
  DashboardOutlined, DatabaseOutlined, DeleteOutlined, DesktopOutlined, DingtalkOutlined,
  DisconnectOutlined, DollarOutlined, DownloadOutlined, EditOutlined, EnvironmentOutlined,
  ExperimentOutlined, ExportOutlined, EyeOutlined, FileOutlined, FilterOutlined,
  FireOutlined, FlagOutlined, FolderOutlined, FrownOutlined, FundOutlined,
  GiftOutlined, GlobalOutlined, GoldOutlined, HeartOutlined, HomeOutlined,
  IdcardOutlined, InboxOutlined, InfoCircleOutlined, KeyOutlined, LaptopOutlined,
  LayoutOutlined, LikeOutlined, LinkOutlined, LockOutlined, LoginOutlined,
  MailOutlined, MenuOutlined, MessageOutlined, MobileOutlined, MoneyCollectOutlined,
  MonitorOutlined, MoonOutlined, NotificationOutlined, NumberOutlined, PaperClipOutlined,
  PartitionOutlined, PhoneOutlined, PictureOutlined, PieChartOutlined, PlaySquareOutlined,
  PrinterOutlined, ProfileOutlined, ProjectOutlined, PushpinOutlined, QrcodeOutlined,
  QuestionCircleOutlined, ReadOutlined, ReconciliationOutlined, RocketOutlined, SafetyOutlined,
  SaveOutlined, ScanOutlined, ScheduleOutlined, SearchOutlined, SecurityScanOutlined,
  SelectOutlined, SendOutlined, SettingOutlined, ShopOutlined, ShoppingOutlined,
  SignalFilled, SisternodeOutlined, SkinOutlined, SkypeOutlined, SlackSquareOutlined,
  SlidersOutlined, SmileOutlined, SolutionOutlined, SoundOutlined, StarOutlined,
  StopOutlined, SunOutlined, SwitcherOutlined, SyncOutlined, TableOutlined,
  TagOutlined, TeamOutlined, ThunderboltOutlined, ToolOutlined, TrophyOutlined,
  TruckOutlined, UnlockOutlined, UploadOutlined, UserOutlined, UsergroupAddOutlined,
  VideoCameraOutlined, WalletOutlined, WarningOutlined, WechatOutlined,
} from '@ant-design/icons';
import { Col, Input, Modal, Row, Tooltip, Typography } from 'antd';
import React, { useMemo, useState } from 'react';

const { Text } = Typography;

interface IconSelectorProps {
  value?: string;
  onChange?: (iconName: string) => void;
}

const IconSelector: React.FC<IconSelectorProps> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredIcons = useMemo(() => {
    if (!search) return ICONS;
    return ICONS.filter((i) => i.includes(search.toLowerCase()));
  }, [search]);

  return (
    <>
      <div
        onClick={() => setOpen(true)}
        style={{
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '4px 11px',
          border: '1px solid #d9d9d9',
          borderRadius: 6,
          minHeight: 32,
        }}
      >
        {value ? React.createElement(
          ICON_COMPONENTS[value as keyof typeof ICON_COMPONENTS] || SettingOutlined,
          { style: { fontSize: 16 } }
        ) : (
          <Text type="secondary">选择图标</Text>
        )}
      </div>

      <Modal
        title="选择图标"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={680}
      >
        <Input.Search
          placeholder="搜索图标..."
          allowClear
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: 16 }}
        />
        <div style={{ maxHeight: 400, overflow: 'auto' }}>
          <Row gutter={[8, 8]}>
            {filteredIcons.map((name) => {
              const Comp = ICON_COMPONENTS[name as keyof typeof ICON_COMPONENTS];
              if (!Comp) return null;
              const isSelected = value === name;
              return (
                <Col key={name} span={3}>
                  <Tooltip title={name}>
                    <div
                      onClick={() => {
                        onChange?.(name);
                        setOpen(false);
                      }}
                      style={{
                        cursor: 'pointer',
                        padding: 8,
                        textAlign: 'center',
                        borderRadius: 6,
                        border: isSelected ? '2px solid #1677ff' : '1px solid transparent',
                        background: isSelected ? '#e6f4ff' : undefined,
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.background = '#f5f5f5';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.background = '';
                      }}
                    >
                      <Comp style={{ fontSize: 20 }} />
                    </div>
                  </Tooltip>
                </Col>
              );
            })}
          </Row>
        </div>
      </Modal>
    </>
  );
};

const ICON_COMPONENTS = {
  appstore: AppstoreOutlined, apartment: ApartmentOutlined, audit: AuditOutlined,
  bank: BankOutlined, 'bar-chart': BarChartOutlined, bell: BellOutlined,
  book: BookOutlined, bug: BugOutlined, build: BuildOutlined, calendar: CalendarOutlined,
  camera: CameraOutlined, car: CarOutlined, 'check-circle': CheckCircleOutlined,
  'clock-circle': ClockCircleOutlined, cloud: CloudOutlined, code: CodeOutlined,
  coffee: CoffeeOutlined, compass: CompassOutlined, container: ContainerOutlined,
  control: ControlOutlined, copy: CopyOutlined, copyright: CopyrightOutlined,
  'credit-card': CreditCardOutlined, crown: CrownOutlined, 'customer-service': CustomerServiceOutlined,
  dashboard: DashboardOutlined, database: DatabaseOutlined, delete: DeleteOutlined,
  desktop: DesktopOutlined, dingtalk: DingtalkOutlined, disconnect: DisconnectOutlined,
  dollar: DollarOutlined, download: DownloadOutlined, edit: EditOutlined,
  environment: EnvironmentOutlined, experiment: ExperimentOutlined, export: ExportOutlined,
  eye: EyeOutlined, file: FileOutlined, filter: FilterOutlined, fire: FireOutlined,
  flag: FlagOutlined, folder: FolderOutlined, frown: FrownOutlined, fund: FundOutlined,
  gift: GiftOutlined, global: GlobalOutlined, gold: GoldOutlined, heart: HeartOutlined,
  home: HomeOutlined, idcard: IdcardOutlined, inbox: InboxOutlined,
  'info-circle': InfoCircleOutlined, key: KeyOutlined, laptop: LaptopOutlined,
  layout: LayoutOutlined, like: LikeOutlined, link: LinkOutlined,
  lock: LockOutlined, login: LoginOutlined, mail: MailOutlined,
  menu: MenuOutlined, message: MessageOutlined, mobile: MobileOutlined,
  'money-collect': MoneyCollectOutlined, monitor: MonitorOutlined, moon: MoonOutlined,
  notification: NotificationOutlined, number: NumberOutlined, 'paper-clip': PaperClipOutlined,
  partition: PartitionOutlined, phone: PhoneOutlined, picture: PictureOutlined,
  'pie-chart': PieChartOutlined, 'play-square': PlaySquareOutlined, printer: PrinterOutlined,
  profile: ProfileOutlined, project: ProjectOutlined, pushpin: PushpinOutlined,
  qrcode: QrcodeOutlined, 'question-circle': QuestionCircleOutlined, read: ReadOutlined,
  reconciliation: ReconciliationOutlined, rocket: RocketOutlined, safety: SafetyOutlined,
  save: SaveOutlined, scan: ScanOutlined, schedule: ScheduleOutlined,
  search: SearchOutlined, 'security-scan': SecurityScanOutlined, select: SelectOutlined,
  send: SendOutlined, setting: SettingOutlined, shop: ShopOutlined,
  shopping: ShoppingOutlined, signal: SignalFilled, sisternode: SisternodeOutlined,
  skin: SkinOutlined, skype: SkypeOutlined, 'slack-square': SlackSquareOutlined,
  sliders: SlidersOutlined, smile: SmileOutlined, solution: SolutionOutlined,
  sound: SoundOutlined, star: StarOutlined, stop: StopOutlined, sun: SunOutlined,
  switcher: SwitcherOutlined, sync: SyncOutlined, table: TableOutlined,
  tag: TagOutlined, team: TeamOutlined, thunderbolt: ThunderboltOutlined,
  tool: ToolOutlined, trophy: TrophyOutlined, truck: TruckOutlined,
  unlock: UnlockOutlined, upload: UploadOutlined, user: UserOutlined,
  'usergroup-add': UsergroupAddOutlined, 'video-camera': VideoCameraOutlined,
  wallet: WalletOutlined, warning: WarningOutlined, wechat: WechatOutlined,
};

/** 所有可选图标名（由映射表派生，避免数组与映射两处重复维护） */
export const ICONS = Object.keys(ICON_COMPONENTS);

/**
 * FontAwesome 类名 -> ICON_COMPONENTS 的 key。
 * RuoYi 后端默认数据存的是 FontAwesome 字符串（如 "fa fa-gear"），
 * 列表页需要把这些字符串映射回 Ant Design Icons 才能正确渲染。
 * 使用数组对避免对象字面量重复 key（Biome noDuplicateObjectKeys）。
 */
const FA_ICON_PAIRS: ReadonlyArray<readonly [string, keyof typeof ICON_COMPONENTS]> = [
  ['gear', 'setting'], ['cog', 'setting'],
  ['video-camera', 'video-camera'], ['film', 'video-camera'],
  ['bars', 'menu'], ['navicon', 'menu'], ['list-ul', 'menu'], ['list', 'menu'], ['list-alt', 'menu'],
  ['tachometer', 'dashboard'], ['dashboard', 'dashboard'],
  ['server', 'database'],
  ['desktop', 'desktop'],
  ['user', 'user'], ['user-secret', 'user'], ['user-circle', 'user'],
  ['cloud', 'cloud'],
  ['code', 'code'],
  ['database', 'database'],
  ['edit', 'edit'], ['edit-pen', 'edit'], ['pencil', 'edit'],
  ['envelope', 'mail'], ['envelope-o', 'mail'],
  ['file-text', 'file'], ['file-text-o', 'file'], ['file', 'file'],
  ['home', 'home'],
  ['info-circle', 'info-circle'],
  ['key', 'key'],
  ['lock', 'lock'],
  ['money-bill', 'money-collect'], ['money', 'money-collect'],
  ['pie-chart', 'pie-chart'],
  ['shopping-bag', 'shopping'], ['shopping-cart', 'shopping'],
  ['tag', 'tag'], ['tags', 'tag'],
  ['trash', 'delete'], ['trash-o', 'delete'],
  ['university', 'bank'],
  ['warning', 'warning'], ['exclamation-circle', 'warning'], ['exclamation-triangle', 'warning'],
  ['wrench', 'tool'],
  ['book', 'book'],
  ['bug', 'bug'],
  ['build', 'build'],
  ['calendar', 'calendar'],
  ['camera', 'camera'],
  ['car', 'car'],
  ['check-circle', 'check-circle'], ['check', 'check-circle'],
  ['clock-circle', 'clock-circle'], ['clock-o', 'clock-circle'],
  ['coffee', 'coffee'],
  ['compass', 'compass'],
  ['container', 'container'],
  ['control', 'control'],
  ['copy', 'copy'], ['clone', 'copy'],
  ['copyright', 'copyright'],
  ['credit-card', 'credit-card'],
  ['crown', 'crown'],
  ['customer-service', 'customer-service'],
  ['delete', 'delete'],
  ['dingtalk', 'dingtalk'],
  ['disconnect', 'disconnect'],
  ['dollar', 'dollar'],
  ['download', 'download'],
  ['environment', 'environment'],
  ['experiment', 'experiment'],
  ['export', 'export'],
  ['eye', 'eye'], ['eye-slash', 'eye'],
  ['filter', 'filter'],
  ['fire', 'fire'],
  ['flag', 'flag'],
  ['folder', 'folder'], ['folder-open', 'folder'],
  ['frown', 'frown'],
  ['fund', 'fund'],
  ['gift', 'gift'],
  ['global', 'global'],
  ['gold', 'gold'],
  ['heart', 'heart'], ['paw', 'heart'],
  ['idcard', 'idcard'],
  ['inbox', 'inbox'],
  ['laptop', 'laptop'],
  ['layout', 'layout'],
  ['like', 'like'],
  ['link', 'link'],
  ['login', 'login'],
  ['mail', 'mail'],
  ['menu', 'menu'],
  ['message', 'message'],
  ['mobile', 'mobile'],
  ['monitor', 'monitor'],
  ['moon', 'moon'],
  ['notification', 'notification'],
  ['number', 'number'], ['calculator', 'number'],
  ['paper-clip', 'paper-clip'],
  ['partition', 'partition'], ['sitemap', 'partition'], ['tree', 'partition'],
  ['phone', 'phone'],
  ['picture', 'picture'], ['image', 'picture'],
  ['play-square', 'play-square'],
  ['printer', 'printer'],
  ['profile', 'profile'],
  ['project', 'project'],
  ['pushpin', 'pushpin'],
  ['qrcode', 'qrcode'],
  ['question-circle', 'question-circle'],
  ['read', 'read'],
  ['reconciliation', 'reconciliation'],
  ['rocket', 'rocket'],
  ['safety', 'safety'], ['shield', 'safety'],
  ['save', 'save'], ['floppy-o', 'save'],
  ['scan', 'scan'],
  ['schedule', 'schedule'],
  ['search', 'search'],
  ['security-scan', 'security-scan'],
  ['select', 'select'],
  ['send', 'send'], ['paper-plane', 'send'],
  ['setting', 'setting'], ['settings', 'setting'],
  ['shop', 'shop'], ['suitcase', 'shop'],
  ['shopping', 'shopping'],
  ['signal', 'signal'],
  ['sisternode', 'sisternode'],
  ['skin', 'skin'],
  ['skype', 'skype'],
  ['slack-square', 'slack-square'],
  ['sliders', 'sliders'], ['sliders-alt', 'sliders'],
  ['smile', 'smile'],
  ['solution', 'solution'],
  ['sound', 'sound'],
  ['star', 'star'],
  ['stop', 'stop'],
  ['sun', 'sun'],
  ['switcher', 'switcher'],
  ['sync', 'sync'],
  ['table', 'table'], ['table-list', 'table'],
  ['team', 'team'], ['users', 'team'],
  ['thunderbolt', 'thunderbolt'], ['bolt', 'thunderbolt'],
  ['tool', 'tool'], ['tools', 'tool'], ['magic', 'tool'],
  ['trophy', 'trophy'],
  ['truck', 'truck'],
  ['unlock', 'unlock'],
  ['upload', 'upload'],
  ['usergroup-add', 'usergroup-add'],
  ['wallet', 'wallet'],
  ['wechat', 'wechat'], ['weixin', 'wechat'],
  ['th', 'appstore'], ['th-list', 'menu'], ['th-large', 'appstore'],
  ['cube', 'build'], ['steam', 'build'],
  ['circle-o', 'check-circle'],
  ['percent', 'pie-chart'],
  // RuoYi 默认 SQL 里其余图标
  ['address-book', 'idcard'], ['address-card', 'idcard'],
  ['bookmark', 'book'],
  ['bullhorn', 'notification'],
  ['indent', 'partition'], ['outdent', 'partition'],
  ['pencil-square', 'edit'],
  ['tasks', 'profile'],
  ['wpforms', 'profile'],
  ['file-image', 'picture'],
  ['location-arrow', 'environment'],
  ['id-card', 'idcard'],
  ['drivers-license', 'idcard'], ['drivers-license-o', 'idcard'],
  ['vcard', 'idcard'], ['vcard-o', 'idcard'],
  ['male', 'user'], ['female', 'user'],
  ['shield-alt', 'safety'],
  ['gg', 'global'],
];

const FA_ICON_MAP: Record<string, keyof typeof ICON_COMPONENTS> = Object.fromEntries(FA_ICON_PAIRS);

/**
 * 把数据库里存的图标字符串渲染成图标。
 * 支持的格式：
 *   1) FontAwesome 类名，如 "fa fa-gear"、"fa fa-user-o"、"fa fa-th-list"
 *   2) FontAwesome 简写，如 "fa:gear"
 *   3) Ant Design Icons key，如 "setting"、"menu"
 * 自动处理 FA4 outline 变种（"-o" 后缀）。
 * 找不到时返回原字符串（兜底，避免静默失败）。
 */
export function renderIcon(value?: string | null): React.ReactNode {
  if (!value) return null;
  let raw: string;
  if (value.startsWith('fa fa-')) {
    raw = value.slice(6);
  } else if (value.startsWith('fa:')) {
    raw = value.slice(3);
  } else {
    raw = value;
  }
  // 先按原 key 查；查不到则尝试去掉 FA4 的 "-o" 后缀（outline 变种，如 user-o → user）
  const key =
    FA_ICON_MAP[raw] || (raw.endsWith('-o') ? FA_ICON_MAP[raw.slice(0, -2)] : undefined) || raw;
  const Comp = ICON_COMPONENTS[key as keyof typeof ICON_COMPONENTS];
  return Comp ? React.createElement(Comp, { style: { fontSize: 16 } }) : value;
}

export default IconSelector;
