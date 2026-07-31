import { Slider, Space } from 'antd';
import React, { useCallback, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';

interface AvatarCropModalProps {
  imageSrc: string;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
}

/** 获取裁剪后的 blob */
function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error('无法创建 Canvas')); return; }

      // 输出固定大小 200x200
      const size = 200;
      canvas.width = size;
      canvas.height = size;

      ctx.drawImage(
        image,
        pixelCrop.x, pixelCrop.y,
        pixelCrop.width, pixelCrop.height,
        0, 0,
        size, size,
      );

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas 转换失败'));
        },
        'image/jpeg',
        0.9,
      );
    };
    image.onerror = () => reject(new Error('图片加载失败'));
  });
}

const AvatarCropModal: React.FC<AvatarCropModalProps> = ({ imageSrc, onCropComplete, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropCompleteHandler = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;
    try {
      const blob = await getCroppedImg(imageSrc, croppedAreaPixels);
      onCropComplete(blob);
    } catch {
      // fallback：直接上传原图
      try {
        const response = await fetch(imageSrc);
        const blob = await response.blob();
        onCropComplete(blob);
      } catch {
        onCancel();
      }
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', zIndex: 1050,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* 顶部工具栏 */}
      <div style={{
        background: '#fff', padding: '12px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontWeight: 500, fontSize: 16 }}>裁剪头像</span>
        <Space>
          <button
            onClick={onCancel}
            style={{
              border: '1px solid #d9d9d9', background: '#fff',
              borderRadius: 6, padding: '6px 24px', cursor: 'pointer',
            }}
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            style={{
              border: 'none', background: '#1677ff', color: '#fff',
              borderRadius: 6, padding: '6px 24px', cursor: 'pointer',
            }}
          >
            确认
          </button>
        </Space>
      </div>

      {/* 裁剪区域 */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onCropComplete={onCropCompleteHandler}
          onZoomChange={setZoom}
        />
      </div>

      {/* 底部控制 */}
      <div style={{
        background: '#fff', padding: '16px 24px',
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <span style={{ fontSize: 13, color: '#666', whiteSpace: 'nowrap' }}>缩放</span>
        <Slider
          style={{ flex: 1 }}
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={setZoom}
        />
      </div>
    </div>
  );
};

export default AvatarCropModal;
