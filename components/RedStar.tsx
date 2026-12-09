type RedStarProps = {
  className?: string;
};

export default function RedStar({
  className = 'text-[#BB1716] text-2xl',
}: RedStarProps) {
  return (
    <span
      className={className}
      aria-hidden='true'>
      *
    </span>
  );
}
