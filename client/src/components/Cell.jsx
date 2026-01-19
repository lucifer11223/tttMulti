export default function Cell({ value, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-20 h-20 border text-amber-300 border-green-500 text-2xl font-bold flex items-center justify-center hover:bg-green-500 hover:text-black transition"
    >
      {value}
    </button>
  );
}
