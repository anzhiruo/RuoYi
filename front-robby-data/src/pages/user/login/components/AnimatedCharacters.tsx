import gsap from 'gsap';
import type React from 'react';
import { useEffect, useRef } from 'react';

interface AnimatedCharactersProps {
  /** 用户名输入框聚焦中（角色互相对视） */
  isTyping?: boolean;
  /** 密码明文展示中（角色集体回避，紫色偶尔偷看） */
  showPassword?: boolean;
  /** 当前密码长度 */
  passwordLength?: number;
  /** 密码守护模式：密码框聚焦时角色集体看向左上"避嫌" */
  isPasswordGuardMode?: boolean;
}

type QuickToMap = Record<string, gsap.QuickToFunc>;

/**
 * 捂眼登录角色联动动画（React 移植自 Peek-Free-Login 的 Vue 版本）
 * 四个纯 CSS 小怪兽：紫色高个、黑色方块、橙色半圆、黄色半圆（带嘴巴）
 */
const AnimatedCharacters: React.FC<AnimatedCharactersProps> = ({
  isTyping = false,
  showPassword = false,
  passwordLength = 0,
  isPasswordGuardMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const rafIdRef = useRef(0);

  const purpleRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const orangeRef = useRef<HTMLDivElement>(null);
  const yellowRef = useRef<HTMLDivElement>(null);

  const purpleFaceRef = useRef<HTMLDivElement>(null);
  const blackFaceRef = useRef<HTMLDivElement>(null);
  const orangeFaceRef = useRef<HTMLDivElement>(null);
  const yellowFaceRef = useRef<HTMLDivElement>(null);
  const yellowMouthRef = useRef<HTMLDivElement>(null);

  const purpleBlinkTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const blackBlinkTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const purplePeekTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lookingTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const isLookingRef = useRef(false);
  const quickToRef = useRef<QuickToMap | null>(null);

  const isHidingPassword = passwordLength > 0 && !showPassword;
  const isShowingPassword = passwordLength > 0 && showPassword;

  // rAF 循环读取的可变状态（避免闭包过期）
  const stateRef = useRef({
    isTyping,
    isHidingPassword,
    isShowingPassword,
    isLooking: false,
    isPasswordGuardMode,
  });
  useEffect(() => {
    stateRef.current = {
      isTyping,
      isHidingPassword,
      isShowingPassword,
      isLooking: isLookingRef.current,
      isPasswordGuardMode,
    };
  }, [isTyping, isHidingPassword, isShowingPassword, isPasswordGuardMode]);

  /** 根据鼠标位置计算脸部/身体偏移 */
  const calcPos = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 3;
    const dx = mouseRef.current.x - cx;
    const dy = mouseRef.current.y - cy;
    return {
      faceX: Math.max(-15, Math.min(15, dx / 20)),
      faceY: Math.max(-10, Math.min(10, dy / 30)),
      bodySkew: Math.max(-6, Math.min(6, -dx / 120)),
    };
  };

  /** 计算眼球瞳孔朝向鼠标的位置（限制最大移动距离） */
  const calcEyePos = (el: HTMLElement, maxDist: number) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = mouseRef.current.x - cx;
    const dy = mouseRef.current.y - cy;
    const dist = Math.min(Math.sqrt(dx ** 2 + dy ** 2), maxDist);
    const angle = Math.atan2(dy, dx);
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist };
  };

  /** 输入用户名时：紫黑角色互相对视 */
  const applyLookAtEachOther = () => {
    const qt = quickToRef.current;
    if (qt) {
      qt.purpleFaceLeft(55);
      qt.purpleFaceTop(65);
      qt.blackFaceLeft(32);
      qt.blackFaceTop(12);
    }
    purpleRef.current?.querySelectorAll('.eyeball-pupil').forEach((p) => {
      gsap.to(p, {
        x: 3,
        y: 4,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    blackRef.current?.querySelectorAll('.eyeball-pupil').forEach((p) => {
      gsap.to(p, {
        x: 0,
        y: -4,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  };

  /** 密码有内容且未明文：紫色角色"捂眼"（脸埋向右下） */
  const applyHidingPassword = () => {
    const qt = quickToRef.current;
    if (qt) {
      qt.purpleFaceLeft(55);
      qt.purpleFaceTop(65);
    }
  };

  /** 密码明文展示：所有角色看向左上回避 */
  const applyShowPassword = () => {
    const qt = quickToRef.current;
    if (qt) {
      qt.purpleSkew(0);
      qt.blackSkew(0);
      qt.orangeSkew(0);
      qt.yellowSkew(0);
      qt.purpleX(0);
      qt.blackX(0);
      qt.purpleHeight(400);
      qt.purpleFaceLeft(20);
      qt.purpleFaceTop(35);
      qt.blackFaceLeft(10);
      qt.blackFaceTop(28);
      qt.orangeFaceX(50 - 82);
      qt.orangeFaceY(85 - 90);
      qt.yellowFaceX(20 - 52);
      qt.yellowFaceY(35 - 40);
      qt.mouthX(10 - 40);
      qt.mouthY(0);
    }
    const pupils = {
      x: -4,
      y: -4,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto' as const,
    };
    purpleRef.current?.querySelectorAll('.eyeball-pupil').forEach((p) => {
      gsap.to(p, pupils);
    });
    blackRef.current?.querySelectorAll('.eyeball-pupil').forEach((p) => {
      gsap.to(p, pupils);
    });
    orangeRef.current?.querySelectorAll('.pupil').forEach((p) => {
      gsap.to(p, { ...pupils, x: -5 });
    });
    yellowRef.current?.querySelectorAll('.pupil').forEach((p) => {
      gsap.to(p, { ...pupils, x: -5 });
    });
  };

  /** 密码守护模式：所有角色固定看向左上"避嫌" */
  const applyPasswordGuardMode = () => {
    const qt = quickToRef.current;
    if (qt) {
      qt.purpleSkew(0);
      qt.blackSkew(0);
      qt.orangeSkew(0);
      qt.yellowSkew(0);
      qt.purpleX(0);
      qt.blackX(0);
      qt.purpleHeight(400);
      qt.purpleFaceLeft(24);
      qt.purpleFaceTop(22);
      qt.blackFaceLeft(14);
      qt.blackFaceTop(20);
      qt.orangeFaceX(22 - 82);
      qt.orangeFaceY(72 - 90);
      qt.yellowFaceX(12 - 52);
      qt.yellowFaceY(22 - 40);
      qt.mouthX(-14);
      qt.mouthY(-8);
    }
    purpleRef.current?.querySelectorAll('.eyeball-pupil').forEach((p) => {
      gsap.to(p, {
        x: -5,
        y: -5,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    blackRef.current?.querySelectorAll('.eyeball-pupil').forEach((p) => {
      gsap.to(p, {
        x: -4,
        y: -4,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    orangeRef.current?.querySelectorAll('.pupil').forEach((p) => {
      gsap.to(p, {
        x: -5,
        y: -5,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    yellowRef.current?.querySelectorAll('.pupil').forEach((p) => {
      gsap.to(p, {
        x: -5,
        y: -5,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  };

  // 主挂载：初始化 quickTo、rAF 跟随循环、鼠标监听、随机眨眼
  useEffect(() => {
    gsap.set('.pupil', { x: 0, y: 0 });
    gsap.set('.eyeball-pupil', { x: 0, y: 0 });

    if (
      !purpleRef.current ||
      !blackRef.current ||
      !orangeRef.current ||
      !yellowRef.current ||
      !purpleFaceRef.current ||
      !blackFaceRef.current ||
      !orangeFaceRef.current ||
      !yellowFaceRef.current ||
      !yellowMouthRef.current
    ) {
      return;
    }

    const quickToBase = { duration: 0.3, ease: 'power2.out' };
    quickToRef.current = {
      purpleSkew: gsap.quickTo(purpleRef.current, 'skewX', quickToBase),
      blackSkew: gsap.quickTo(blackRef.current, 'skewX', quickToBase),
      orangeSkew: gsap.quickTo(orangeRef.current, 'skewX', quickToBase),
      yellowSkew: gsap.quickTo(yellowRef.current, 'skewX', quickToBase),
      purpleX: gsap.quickTo(purpleRef.current, 'x', quickToBase),
      blackX: gsap.quickTo(blackRef.current, 'x', quickToBase),
      purpleHeight: gsap.quickTo(purpleRef.current, 'height', quickToBase),
      purpleFaceLeft: gsap.quickTo(purpleFaceRef.current, 'left', quickToBase),
      purpleFaceTop: gsap.quickTo(purpleFaceRef.current, 'top', quickToBase),
      blackFaceLeft: gsap.quickTo(blackFaceRef.current, 'left', quickToBase),
      blackFaceTop: gsap.quickTo(blackFaceRef.current, 'top', quickToBase),
      orangeFaceX: gsap.quickTo(orangeFaceRef.current, 'x', {
        duration: 0.2,
        ease: 'power2.out',
      }),
      orangeFaceY: gsap.quickTo(orangeFaceRef.current, 'y', {
        duration: 0.2,
        ease: 'power2.out',
      }),
      yellowFaceX: gsap.quickTo(yellowFaceRef.current, 'x', {
        duration: 0.2,
        ease: 'power2.out',
      }),
      yellowFaceY: gsap.quickTo(yellowFaceRef.current, 'y', {
        duration: 0.2,
        ease: 'power2.out',
      }),
      mouthX: gsap.quickTo(yellowMouthRef.current, 'x', {
        duration: 0.2,
        ease: 'power2.out',
      }),
      mouthY: gsap.quickTo(yellowMouthRef.current, 'y', {
        duration: 0.2,
        ease: 'power2.out',
      }),
    };

    const tick = () => {
      const container = containerRef.current;
      const qt = quickToRef.current;
      if (!container || !qt) return;

      const state = stateRef.current;

      if (state.isPasswordGuardMode) {
        applyPasswordGuardMode();
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      if (purpleRef.current && !state.isShowingPassword) {
        const pp = calcPos(purpleRef.current);
        if (state.isTyping || state.isHidingPassword) {
          qt.purpleSkew(pp.bodySkew - 12);
          qt.purpleX(40);
          qt.purpleHeight(440);
        } else {
          qt.purpleSkew(pp.bodySkew);
          qt.purpleX(0);
          qt.purpleHeight(400);
        }
      }

      if (blackRef.current && !state.isShowingPassword) {
        const bp = calcPos(blackRef.current);
        if (state.isLooking) {
          qt.blackSkew(bp.bodySkew * 1.5 + 10);
          qt.blackX(20);
        } else if (state.isTyping || state.isHidingPassword) {
          qt.blackSkew(bp.bodySkew * 1.5);
          qt.blackX(0);
        } else {
          qt.blackSkew(bp.bodySkew);
          qt.blackX(0);
        }
      }

      if (orangeRef.current && !state.isShowingPassword) {
        const op = calcPos(orangeRef.current);
        qt.orangeSkew(op.bodySkew);
        qt.orangeFaceX(op.faceX);
        qt.orangeFaceY(op.faceY);
      }

      if (yellowRef.current && !state.isShowingPassword) {
        const yp = calcPos(yellowRef.current);
        qt.yellowSkew(yp.bodySkew);
        qt.yellowFaceX(yp.faceX);
        qt.yellowFaceY(yp.faceY);
        qt.mouthX(yp.faceX);
        qt.mouthY(yp.faceY);
      }

      if (purpleRef.current && !state.isShowingPassword && !state.isLooking) {
        const pp = calcPos(purpleRef.current);
        const purpleFaceX =
          pp.faceX >= 0 ? Math.min(25, pp.faceX * 1.5) : pp.faceX;
        qt.purpleFaceLeft(45 + purpleFaceX);
        qt.purpleFaceTop(40 + pp.faceY);
      }

      if (blackRef.current && !state.isShowingPassword && !state.isLooking) {
        const bp = calcPos(blackRef.current);
        qt.blackFaceLeft(26 + bp.faceX);
        qt.blackFaceTop(32 + bp.faceY);
      }

      if (!state.isShowingPassword) {
        container.querySelectorAll('.pupil').forEach((p) => {
          const el = p as HTMLElement;
          const maxDist = Number(el.dataset.maxDistance) || 5;
          const ePos = calcEyePos(el, maxDist);
          gsap.set(el, { x: ePos.x, y: ePos.y });
        });

        if (!state.isLooking) {
          container.querySelectorAll('.eyeball').forEach((eb) => {
            const el = eb as HTMLElement;
            const maxDist = Number(el.dataset.maxDistance) || 10;
            const pupil = el.querySelector(
              '.eyeball-pupil',
            ) as HTMLElement | null;
            if (!pupil) return;
            const ePos = calcEyePos(el, maxDist);
            gsap.set(pupil, { x: ePos.x, y: ePos.y });
          });
        }
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafIdRef.current = requestAnimationFrame(tick);

    // 随机眨眼（紫 / 黑角色）
    const purpleEyeballs = purpleRef.current.querySelectorAll('.eyeball');
    const blackEyeballs = blackRef.current.querySelectorAll('.eyeball');

    const scheduleBlink = (
      eyeballs: NodeListOf<Element>,
      timerRef: React.MutableRefObject<
        ReturnType<typeof setTimeout> | undefined
      >,
      defaultSize: number,
    ) => {
      timerRef.current = setTimeout(
        () => {
          eyeballs.forEach((el) => {
            gsap.to(el, { height: 2, duration: 0.08, ease: 'power2.in' });
          });
          setTimeout(() => {
            eyeballs.forEach((el) => {
              const size =
                Number((el as HTMLElement).style.width.replace('px', '')) ||
                defaultSize;
              gsap.to(el, { height: size, duration: 0.08, ease: 'power2.out' });
            });
            scheduleBlink(eyeballs, timerRef, defaultSize);
          }, 150);
        },
        Math.random() * 4000 + 3000,
      );
    };

    scheduleBlink(purpleEyeballs, purpleBlinkTimerRef, 18);
    scheduleBlink(blackEyeballs, blackBlinkTimerRef, 16);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafIdRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 密码守护 / 明文 / 隐藏 三种姿态切换
  useEffect(() => {
    if (isPasswordGuardMode) {
      applyPasswordGuardMode();
    } else if (isShowingPassword) {
      applyShowPassword();
    } else if (isHidingPassword) {
      applyHidingPassword();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPasswordGuardMode, isShowingPassword, isHidingPassword]);

  // 输入用户名时互相对视，800ms 后恢复
  useEffect(() => {
    if (isPasswordGuardMode) {
      clearTimeout(lookingTimerRef.current);
      isLookingRef.current = false;
      stateRef.current.isLooking = false;
      return;
    }
    if (isTyping && !isShowingPassword) {
      isLookingRef.current = true;
      stateRef.current.isLooking = true;
      applyLookAtEachOther();

      clearTimeout(lookingTimerRef.current);
      lookingTimerRef.current = setTimeout(() => {
        isLookingRef.current = false;
        stateRef.current.isLooking = false;
        purpleRef.current?.querySelectorAll('.eyeball-pupil').forEach((p) => {
          gsap.killTweensOf(p);
        });
      }, 800);
    } else {
      clearTimeout(lookingTimerRef.current);
      isLookingRef.current = false;
      stateRef.current.isLooking = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTyping, isShowingPassword, isPasswordGuardMode]);

  // 明文展示密码时：紫色角色每隔几秒偷偷瞄一眼
  useEffect(() => {
    if (isPasswordGuardMode || !isShowingPassword || passwordLength <= 0) {
      clearTimeout(purplePeekTimerRef.current);
      return;
    }
    const purpleEyePupils =
      purpleRef.current?.querySelectorAll('.eyeball-pupil');
    if (!purpleEyePupils?.length) return;

    const schedulePeek = () => {
      purplePeekTimerRef.current = setTimeout(
        () => {
          purpleEyePupils.forEach((p) => {
            gsap.to(p, {
              x: 4,
              y: 5,
              duration: 0.3,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          });
          const qt = quickToRef.current;
          if (qt) {
            qt.purpleFaceLeft(20);
            qt.purpleFaceTop(35);
          }
          setTimeout(() => {
            purpleEyePupils.forEach((p) => {
              gsap.to(p, {
                x: -4,
                y: -4,
                duration: 0.3,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            });
            schedulePeek();
          }, 800);
        },
        Math.random() * 3000 + 2000,
      );
    };

    schedulePeek();
    return () => clearTimeout(purplePeekTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isShowingPassword, passwordLength, isPasswordGuardMode]);

  // 卸载清理定时器
  useEffect(() => {
    return () => {
      clearTimeout(purpleBlinkTimerRef.current);
      clearTimeout(blackBlinkTimerRef.current);
      clearTimeout(purplePeekTimerRef.current);
      clearTimeout(lookingTimerRef.current);
      cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', width: 550, height: 400 }}
    >
      {/* 紫色高个 */}
      <div ref={purpleRef} style={styles.purple}>
        <div ref={purpleFaceRef} style={styles.purpleFace}>
          <div
            className="eyeball"
            data-max-distance="5"
            style={styles.smallEye}
          >
            <div className="eyeball-pupil" style={styles.smallPupil} />
          </div>
          <div
            className="eyeball"
            data-max-distance="5"
            style={styles.smallEye}
          >
            <div className="eyeball-pupil" style={styles.smallPupil} />
          </div>
        </div>
      </div>

      {/* 黑色方块 */}
      <div ref={blackRef} style={styles.black}>
        <div ref={blackFaceRef} style={styles.blackFace}>
          <div
            className="eyeball"
            data-max-distance="4"
            style={styles.blackEye}
          >
            <div className="eyeball-pupil" style={styles.blackPupil} />
          </div>
          <div
            className="eyeball"
            data-max-distance="4"
            style={styles.blackEye}
          >
            <div className="eyeball-pupil" style={styles.blackPupil} />
          </div>
        </div>
      </div>

      {/* 橙色半圆 */}
      <div ref={orangeRef} style={styles.orange}>
        <div ref={orangeFaceRef} style={styles.orangeFace}>
          <div
            className="pupil"
            data-max-distance="5"
            style={styles.dotPupil}
          />
          <div
            className="pupil"
            data-max-distance="5"
            style={styles.dotPupil}
          />
        </div>
      </div>

      {/* 黄色半圆（带嘴巴） */}
      <div ref={yellowRef} style={styles.yellow}>
        <div ref={yellowFaceRef} style={styles.yellowFace}>
          <div
            className="pupil"
            data-max-distance="5"
            style={styles.dotPupil}
          />
          <div
            className="pupil"
            data-max-distance="5"
            style={styles.dotPupil}
          />
        </div>
        <div ref={yellowMouthRef} style={styles.yellowMouth} />
      </div>
    </div>
  );
};

const eyeBase: React.CSSProperties = {
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  willChange: 'height',
};

const styles: Record<string, React.CSSProperties> = {
  purple: {
    position: 'absolute',
    bottom: 0,
    left: 70,
    width: 180,
    height: 400,
    backgroundColor: '#6C3FF5',
    borderRadius: '10px 10px 0 0',
    zIndex: 1,
    transformOrigin: 'bottom center',
    willChange: 'transform',
  },
  black: {
    position: 'absolute',
    bottom: 0,
    left: 240,
    width: 120,
    height: 310,
    backgroundColor: '#2D2D2D',
    borderRadius: '8px 8px 0 0',
    zIndex: 2,
    transformOrigin: 'bottom center',
    willChange: 'transform',
  },
  orange: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 240,
    height: 200,
    backgroundColor: '#FF9B6B',
    borderRadius: '120px 120px 0 0',
    zIndex: 3,
    transformOrigin: 'bottom center',
    willChange: 'transform',
  },
  yellow: {
    position: 'absolute',
    bottom: 0,
    left: 310,
    width: 140,
    height: 230,
    backgroundColor: '#E8D754',
    borderRadius: '70px 70px 0 0',
    zIndex: 4,
    transformOrigin: 'bottom center',
    willChange: 'transform',
  },
  purpleFace: {
    position: 'absolute',
    display: 'flex',
    gap: 32,
    left: 45,
    top: 40,
  },
  blackFace: {
    position: 'absolute',
    display: 'flex',
    gap: 24,
    left: 26,
    top: 32,
  },
  orangeFace: {
    position: 'absolute',
    display: 'flex',
    gap: 32,
    left: 82,
    top: 90,
  },
  yellowFace: {
    position: 'absolute',
    display: 'flex',
    gap: 24,
    left: 52,
    top: 40,
  },
  yellowMouth: {
    position: 'absolute',
    width: 80,
    height: 4,
    backgroundColor: '#2D2D2D',
    borderRadius: 9999,
    left: 40,
    top: 88,
  },
  smallEye: { ...eyeBase, width: 18, height: 18, backgroundColor: 'white' },
  blackEye: { ...eyeBase, width: 16, height: 16, backgroundColor: 'white' },
  smallPupil: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    backgroundColor: '#2D2D2D',
    willChange: 'transform',
  },
  blackPupil: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    backgroundColor: '#2D2D2D',
    willChange: 'transform',
  },
  dotPupil: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    backgroundColor: '#2D2D2D',
    willChange: 'transform',
  },
};

export default AnimatedCharacters;
