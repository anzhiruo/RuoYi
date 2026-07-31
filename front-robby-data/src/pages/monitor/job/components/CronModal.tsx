import { App, Button, Input, Modal, Space, Table, Tabs } from 'antd';
import React, { useState } from 'react';
import { checkCronExpressionIsValid, queryCronExpression } from '@/services/robbydata/monitor/job';

interface CronModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (cronExpression: string) => void;
  initialValue?: string;
}

/** Cron 常用预设 */
const PRESETS: { label: string; value: string }[] = [
  { label: '每分钟', value: '0 * * * * ?' },
  { label: '每5分钟', value: '0 */5 * * * ?' },
  { label: '每小时', value: '0 0 * * * ?' },
  { label: '每天0点', value: '0 0 0 * * ?' },
  { label: '每天2点', value: '0 0 2 * * ?' },
  { label: '每周一0点', value: '0 0 0 ? * 1' },
  { label: '每月1号0点', value: '0 0 0 1 * ?' },
  { label: '每10秒', value: '*/10 * * * * ?' },
  { label: '每30秒', value: '*/30 * * * * ?' },
];

const CronModal: React.FC<CronModalProps> = ({ open, onClose, onSelect, initialValue }) => {
  const { message } = App.useApp();
  const [expression, setExpression] = useState(initialValue || '');
  const [runTimes, setRunTimes] = useState<string[]>([]);
  const [validating, setValidating] = useState(false);

  const handleQuery = async () => {
    if (!expression.trim()) {
      message.warning('请输入 Cron 表达式');
      return;
    }
    setValidating(true);
    try {
      const validRes = await checkCronExpressionIsValid(expression.trim());
      if (validRes.code !== 0) {
        message.error(validRes.msg || 'Cron 表达式不合法');
        setRunTimes([]);
        return;
      }
      const res = await queryCronExpression(expression.trim());
      if (res.code === 0 && res.data) {
        setRunTimes(res.data);
        message.success('解析成功');
      } else {
        message.error(res.msg || '解析失败');
        setRunTimes([]);
      }
    } catch {
      message.error('解析失败');
    } finally {
      setValidating(false);
    }
  };

  const handleSelect = (value: string) => {
    setExpression(value);
  };

  const handleConfirm = () => {
    if (!expression.trim()) {
      message.warning('请选择或输入 Cron 表达式');
      return;
    }
    onSelect(expression.trim());
    onClose();
  };

  return (
    <Modal
      title="Cron 表达式生成器"
      open={open}
      onCancel={onClose}
      onOk={handleConfirm}
      width={680}
      destroyOnHidden
    >
      <Tabs
        items={[
          {
            key: 'presets',
            label: '常用预设',
            children: (
              <Table
                dataSource={PRESETS}
                rowKey="value"
                size="small"
                pagination={false}
                columns={[
                  { title: '描述', dataIndex: 'label', width: 120 },
                  { title: '表达式', dataIndex: 'value' },
                  {
                    title: '操作',
                    width: 80,
                    render: (_, record) => (
                      <a onClick={() => handleSelect(record.value)}>选择</a>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            key: 'custom',
            label: '自定义',
            children: (
              <div>
                <Input.TextArea
                  value={expression}
                  onChange={(e) => setExpression(e.target.value)}
                  placeholder="请输入 Cron 表达式，如：0 0 2 * * ?"
                  rows={3}
                  style={{ marginBottom: 12 }}
                />
                <Space>
                  <Button type="primary" onClick={handleQuery} loading={validating}>
                    解析表达式
                  </Button>
                </Space>
                {runTimes.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontWeight: 500, marginBottom: 8 }}>近 10 次执行时间：</div>
                    <div
                      style={{
                        background: '#fafafa',
                        borderRadius: 6,
                        padding: '8px 12px',
                        maxHeight: 200,
                        overflow: 'auto',
                        fontSize: 13,
                      }}
                    >
                      {runTimes.map((t, i) => (
                        <div key={i}>{i + 1}. {t}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ),
          },
        ]}
      />
    </Modal>
  );
};

export default CronModal;
