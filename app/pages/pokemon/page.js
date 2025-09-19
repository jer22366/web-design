"use client";
import { useState, useEffect, useMemo, useRef } from "react";

function PokemonModal({ selected, onClose }) {
  if (!selected) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-96 relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-black"
        >
          ✕
        </button>
        <div className="flex flex-col items-center">
          <img
            src={selected.sprites.other["official-artwork"].front_default}
            alt={selected.name}
            className="w-40 h-40 object-contain mb-4"
          />
          <h2 className="text-2xl font-bold capitalize mb-2">{selected.name}</h2>
          <p><strong>ID:</strong> {selected.id}</p>
          <p><strong>Height:</strong> {selected.height}</p>
          <p><strong>Weight:</strong> {selected.weight}</p>
          <p><strong>Types:</strong> {selected.types.map(t => t.type.name).join(", ")}</p>
          <p><strong>Abilities:</strong> {selected.abilities.map(a => a.ability.name).join(", ")}</p>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [pokemons, setPokemons] = useState([]);
  const [next, setNext] = useState(null);
  const [url, setUrl] = useState("https://pokeapi.co/api/v2/pokemon");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadMoreRef = useRef(null); // 用來觸發 IntersectionObserver

  // 顏色函式
  const getTypeColor = (type, isLabel = false) => {
    const colors = {
      fire: isLabel ? "bg-red-500" : "bg-red-400",
      water: isLabel ? "bg-blue-500" : "bg-blue-400",
      grass: isLabel ? "bg-green-500" : "bg-green-400",
      electric: isLabel ? "bg-yellow-400 text-black" : "bg-yellow-300 text-black",
      ice: isLabel ? "bg-cyan-300 text-black" : "bg-cyan-200 text-black",
      psychic: isLabel ? "bg-pink-500" : "bg-pink-400",
      rock: isLabel ? "bg-gray-500" : "bg-gray-400",
      ground: isLabel ? "bg-yellow-700" : "bg-yellow-600",
      bug: isLabel ? "bg-lime-500" : "bg-lime-400",
      poison: isLabel ? "bg-purple-500" : "bg-purple-400",
      dragon: isLabel ? "bg-indigo-700" : "bg-indigo-600",
      default: isLabel ? "bg-gray-400" : "bg-gray-300",
    };
    return colors[type] || colors.default;
  };

  // Fetch Pokémon
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setNext(data.next);
        return Promise.all(data.results.map((p) => fetch(p.url).then((r) => r.json())));
      })
      .then((all) => setPokemons((prev) => [...prev, ...all]))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [url]);

  // 篩選 + 搜尋
  const filteredPokemons = useMemo(() => {
    return pokemons.filter((p) => {
      const nameMatch = p.forms[0].name.toLowerCase().includes(search.toLowerCase());
      const typeMatch = filterType === "all" || p.types.some((t) => t.type.name === filterType);
      return nameMatch && typeMatch;
    });
  }, [pokemons, search, filterType]);

  // IntersectionObserver 無限滾動
  useEffect(() => {
    if (!next || filterType !== "all") return; // 只有 all 顯示時才觸發
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setUrl(next);
        }
      },
      { threshold: 1 }
    );
    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }
    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [next, filterType]);

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-gray-100 min-h-screen">
      {/* 搜尋與篩選 */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Search Pokémon..."
          className="p-2 border rounded-lg w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="p-2 border rounded-lg"
        >
          <option value="all">All Types</option>
          <option value="fire">Fire</option>
          <option value="water">Water</option>
          <option value="grass">Grass</option>
          <option value="electric">Electric</option>
          <option value="ice">Ice</option>
          <option value="psychic">Psychic</option>
          <option value="rock">Rock</option>
          <option value="ground">Ground</option>
          <option value="bug">Bug</option>
          <option value="poison">Poison</option>
          <option value="dragon">Dragon</option>
        </select>
      </div>

      {/* 卡片區 */}
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">Error loading Pokémon</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-[1200px] w-full justify-center">
        {filteredPokemons.length > 0 ? (
          filteredPokemons.map((p) => {
            const mainType = p.types[0].type.name;
            const bgColor = getTypeColor(mainType);
            return (
              <div
                key={p.id}
                onClick={() => setSelected(p)}
                className={`cursor-pointer p-4 rounded-2xl shadow flex flex-col items-center hover:shadow-lg transition min-h-[250px] ${bgColor}`}
              >
                <div className="w-40 h-40 p-4 bg-gray-200 rounded-full flex items-center justify-center">
                  <img
                    src={p.sprites.front_default}
                    className="w-full h-full object-contain"
                    alt={p.forms[0].name}
                  />
                </div>
                <div className="text-xl font-bold mt-2 capitalize">{p.forms[0].name}</div>
                <div className="flex mt-2 gap-2 flex-wrap justify-center">
                  {p.types.map((t) => (
                    <span
                      key={t.slot}
                      className={`px-2 py-1 text-white text-sm rounded-full ${getTypeColor(t.type.name, true)}`}
                    >
                      {t.type.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          !loading && <div>No Pokémon found</div>
        )}
      </div>

      {/* Infinite Scroll 標記點 */}
      {filterType === "all" && next && (
        <div ref={loadMoreRef} className="h-10 flex items-center justify-center text-gray-500">
          Loading more...
        </div>
      )}

      {/* Modal */}
      <PokemonModal selected={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
