interface TallyLogoProps {
  size?: number
}

export default function TallyLogo({ size = 28 }: TallyLogoProps) {
  return (
    <img
      className="tally-logo"
      src={`${import.meta.env.BASE_URL}favicon.svg`}
      alt=""
      width={size}
      height={size}
    />
  )
}
