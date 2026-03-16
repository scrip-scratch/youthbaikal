export const EmptyIcon = (props: { size?: number }) => {
  const size = props.size ?? 20;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="opacity-50"
    >
      <path
        d="M7 12H17"
        stroke="#6c757d"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
