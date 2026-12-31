import { useEffect, useRef, useState } from "react";
import { ShaderFill } from "@figma/expressive-components";

import styles from "./BannerShader.module.css";
import { manifest, params, render, setup } from "./liquidFlow";

// 다시 그려질 때 효과가 처음부터 시작되지 않도록 컴포넌트 밖에 둠
const shader = { setup, render, params, manifest };

// 배너에서 마우스를 따라 물감이 퍼지는 효과
// WebGPU를 지원하지 않는 브라우저에서는 어두운 막만 보임
export default function BannerShader() {
  const shadeRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  const canAnimate = window.matchMedia(
    "(hover: hover) and (prefers-reduced-motion: no-preference)",
  ).matches;

  // 배너가 화면에 보일 때만 효과를 켜서 배터리를 아낌
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    });

    observer.observe(shadeRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={shadeRef} className={styles.shade} aria-hidden="true">
      {canAnimate && isVisible && <ShaderFill shader={shader} />}
    </div>
  );
}
