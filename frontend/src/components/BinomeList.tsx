import { useRef, useState } from "react";

export const BinomeList = () => {
  const [data] = useState([
    { id: "24", title: "Binome 1" },
    { id: "25", title: "Binome 2" },
    { id: "26", title: "Binome 3" },
    { id: "27", title: "Binome 4" },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleHandle = () => {
    if (inputRef.current) {
      console.log("Value:", inputRef.current.value);
    }
  };

  return (
    <div>
      <div className="header">
        <h2>Les binomes</h2>
      </div>
      <div>
        <form action="">
          <input
            type="text"
            placeholder="Search ..."
            ref={inputRef}
            onChange={handleHandle}
          />
        </form>
      </div>
      <div className="list">
        <ul className="list">
          {data.map((item) => (
            <li key={item.id} className="list-item">
              {item.title}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
