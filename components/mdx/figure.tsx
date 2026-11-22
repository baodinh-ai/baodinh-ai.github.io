import { getImageSize } from '@/lib/images'

export type FigureProps = {
  src: string
  alt: string
  caption?: string
  /** Ảnh riêng cho chế độ tối (ví dụ sơ đồ nền trong suốt nét đen). */
  srcDark?: string
  /** small ≈ 22rem, medium ≈ 32rem, full = bề rộng cột (mặc định). */
  size?: 'small' | 'medium' | 'full'
  width?: number
  height?: number
  /** Ảnh đầu trang: tải ngay thay vì lazy. */
  priority?: boolean
}

function Img({
  src,
  alt,
  width,
  height,
  priority,
  className,
}: {
  src: string
  alt: string
  width?: number
  height?: number
  priority?: boolean
  className?: string
}) {
  const size = width && height ? { width, height } : getImageSize(src)
  return (
    // eslint-disable-next-line @next/next/no-img-element -- site tĩnh, ảnh không qua bộ tối ưu của Next.
    <img
      src={src}
      alt={alt}
      width={size?.width}
      height={size?.height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
    />
  )
}

export function Figure({ src, alt, caption, srcDark, size = 'full', width, height, priority }: FigureProps) {
  const sizeClass = size === 'full' ? '' : ` figure--${size}`
  return (
    <figure className={`figure${sizeClass}`}>
      {srcDark ? (
        <>
          <Img src={src} alt={alt} width={width} height={height} priority={priority} className="theme-light-only" />
          <Img src={srcDark} alt={alt} width={width} height={height} priority={priority} className="theme-dark-only" />
        </>
      ) : (
        <Img src={src} alt={alt} width={width} height={height} priority={priority} />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

export type GalleryImage = { src: string; alt: string; caption?: string }

export function Gallery({
  images,
  columns = 2,
  caption,
}: {
  images: GalleryImage[]
  columns?: number
  caption?: string
}) {
  const cols = columns === 3 ? 3 : 2
  return (
    <figure className="figure">
      <div className={`gallery gallery--${cols}`}>
        {images.map((image) => (
          <figure key={image.src}>
            <Img src={image.src} alt={image.alt} />
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

export function Video({
  src,
  poster,
  alt,
  caption,
  autoplay = false,
}: {
  src: string
  poster?: string
  /** Mô tả nội dung video cho trình đọc màn hình. */
  alt?: string
  caption?: string
  autoplay?: boolean
}) {
  const posterSize = poster ? getImageSize(poster) : null
  const type = src.endsWith('.webm') ? 'video/webm' : src.endsWith('.mp4') ? 'video/mp4' : undefined
  return (
    <figure className="figure">
      <video
        controls
        muted={autoplay}
        autoPlay={autoplay}
        loop={autoplay}
        playsInline
        preload="metadata"
        poster={poster}
        width={posterSize?.width}
        height={posterSize?.height}
        aria-label={alt}
      >
        <source src={src} type={type} />
        <a href={src}>{alt ?? src}</a>
      </video>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
