import React from "react";

type StaticOrString = string | { src: string; height?: number; width?: number };

export default function Image({ src, alt = "", width, height, fill, priority, className, style, ...rest }: any) {
  const resolved: string = typeof src === "string" ? src : src?.src || "";
  const mergedStyle: React.CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...style }
    : style || {};
  return (
    <img
      src={resolved}
      alt={alt}
      width={width}
      height={height}
      className={className}
      style={mergedStyle}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      {...rest}
    />
  );
}
