import Cell from "./Cell";

export default function Board({ board, handleMove }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {board.map((cell, index) => (
        <Cell key={index} value={cell} onClick={() => handleMove(index)} />
      ))}
    </div>
  );
}
