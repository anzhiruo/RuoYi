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
const ICONS = Object.keys(ICON_COMPONENTS);

export default IconSelector;
