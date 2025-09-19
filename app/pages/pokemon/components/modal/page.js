
export default function PokemonModal({ selected, onClose }) {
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