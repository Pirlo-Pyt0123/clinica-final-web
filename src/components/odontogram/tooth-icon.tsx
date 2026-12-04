interface Props {
    size?: number;
}

export default function ToothIcon({ size = 32 }: Props) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="transition"
        >
            <path
                d="M22 6C15 6 10 12 10 21c0 7 3 12 5 17 2 5 2 15 7 18 4 2 6-4 8-11 1-4 3-4 4 0 2 7 4 13 8 11 5-3 5-13 7-18 2-5 5-10 5-17C54 12 49 6 42 6c-4 0-7 2-10 4-3-2-6-4-10-4Z"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}