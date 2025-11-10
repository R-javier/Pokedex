import { useEffect, useState } from "react";
import * as v from "valibot";
import "./App.css";

const UndetailedPokemonSchema = v.object({
  name: v.string(),
  url: v.string(),
});
type UndetailedPokemon = v.InferOutput<typeof UndetailedPokemonSchema>;

const PokemonSchema = v.object({
  id: v.number(),
  name: v.string(),
  sprites: v.object({
    front_default: v.string(),
  }),
  height: v.number(),
  weight: v.number(),
  types: v.array(
    v.object({
      type: v.object({
        name: v.string(),
      }),
    }),
  ),
});
type Pokemon = v.InferOutput<typeof PokemonSchema>;

function App() {
  const [pokemons, setPokemons] = useState<UndetailedPokemon[]>([]);
  const [selectedPokemons, setSelectedPokemons] = useState<Pokemon[]>([]);
  const [textPokemon, setTextPokemon] = useState("");

  useEffect(() => {
    async function run() {
      const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=5");
      const data = await response.json();
      const validated = v.parse(v.array(UndetailedPokemonSchema), data.results);
      setPokemons(validated);
    }
    run();
  }, []);

  function onAdd(pokemonDetails: Pokemon) {
    setSelectedPokemons((prevSelectedPokemons) => {
      return [...prevSelectedPokemons, pokemonDetails];
    });
  }

  function onDeleted(pokemon: Pokemon) {
    const pokemonDeleted = selectedPokemons.filter(
      (_pokemon) => _pokemon.name !== pokemon.name,
    );
    setSelectedPokemons(pokemonDeleted);
  }

  function searchPokemon(e: React.ChangeEvent<HTMLInputElement>) {
    setTextPokemon(e.target.value);
  }

  const showingPokemons = pokemons.filter((pokemon) => {
    if (!textPokemon) {
      return true;
    }
    return pokemon.name.toLowerCase().includes(textPokemon.toLowerCase());
  });

  return (
    <>
      <div>Pokedex</div>
      <input
        value={textPokemon}
        type="text"
        placeholder="Busca el Pokemon"
        onChange={searchPokemon}
      />
      <select name="" id=""></select>
      <section className="pokedex-container">
        <div className="pokemon-list">
          {showingPokemons.map((pokemon) => {
            const id = `pokemon-${pokemon.url}`;
            return (
              <Pokemon
                key={id}
                name={pokemon.name}
                url={pokemon.url}
                onAdd={(details) => onAdd(details)}
                isAdded={selectedPokemons.some((p) => p.name === pokemon.name)}
              />
            );
          })}
        </div>
        <div className="selected-list">
          <PokemonCard
            selectedPokemons={selectedPokemons}
            onDeleted={onDeleted}
          />
        </div>
      </section>
    </>
  );
}

function Pokemon({
  name,
  url,
  onAdd,
  isAdded,
}: {
  name: string;
  url: string;
  onAdd: (pokemon: Pokemon) => void;
  isAdded: boolean;
}) {
  const [details, setDetails] = useState<Pokemon | null>(null);

  useEffect(() => {
    async function run() {
      const response = await fetch(url);
      const data = await response.json();
      const details = v.parse(PokemonSchema, data);
      setDetails(details);
    }
    run();
  }, [url]);

  if (!details) return <p>Loading {name}...</p>;

  function handleClick() {
    if (!details) return;
    onAdd(details);
  }

  return (
    <div className="pokemon-list">
      <h3>{details.name}</h3>
      {!isAdded && (
        <button type="button" onClick={handleClick}>
          add
        </button>
      )}
    </div>
  );
}

function PokemonCard({
  selectedPokemons,
  onDeleted,
}: {
  selectedPokemons: Pokemon[];
  onDeleted: (pokemon: Pokemon) => void;
}) {
  return (
    <section>
      <h3>Pokemon Seleccionado</h3>
      <ul>
        {selectedPokemons.map((pokemon) => {
          const id = `pokemon-${pokemon.id}`;
          return (
            <li key={id}>
              {
                <div>
                  <img src={pokemon.sprites.front_default} alt={pokemon.name} />
                  <p>{pokemon.name}</p>
                  <p>{pokemon.types.map((t) => t.type.name).join(", ")}</p>
                  <p>Height: {pokemon.height}</p>
                  <p>Weight: {pokemon.weight}</p>
                  <button type="button" onClick={() => onDeleted(pokemon)}>
                    Delete
                  </button>
                </div>
              }
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default App;
