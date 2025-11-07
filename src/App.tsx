import { useEffect,useState } from 'react'
import * as v from 'valibot'
import './App.css'


function Pokemon({
  name,
   url,
   onAdd,
   isAdded
  }: {
    name: string,
    url: string,
    onAdd: (pokemon: {
      name:string;
      sprites: {front_default: string};
      types: {type: {name: string}}[];
      height: number;
      weight: number;
    }) => void
    isAdded: boolean;
  }){
  const [details, setDetails] = 
useState<{
    name: string;
    sprites: { front_default: string };
    types: { type: { name: string } }[];
    height: number;
    weight: number;
  } | null>(null);

 
  
  useEffect(() => {
     async function run(){
      const response = await fetch(url);
      const data = await response.json();
      console.log(data);
      setDetails(data)
     }
     run()
  },[url])

  if(!details) return <p>Loading {name}...</p>

  function handleClick(){
    if(!details) return;
    onAdd(details);
  }
  
return (
<div className='pokemon-list'>
  <h3>{details.name}</h3>
  {/*
  <h2>{details.types.map((t: any) => t.type.name).join(", ")}</h2>
  <img src={details.sprites.front_default} alt={details.name}/>
  */}
  {
    !isAdded && ( <button type='button' onClick={handleClick}>add</button>)  
  }
</div>
)
}

function PokemonCard({
  selectedPokemons,
  onDeleted,
}:{
  selectedPokemons: {
    name: string;
    sprites: {front_default: string};
    types:{type: {name: string}}[];
    height: number;
    weight: number;
  }[];
  onDeleted: (pokemon: {
    name:string;
    sprites:{front_default: string};
    types:{type:{name:string}}[];
    height: number;
    weight:number;
  }) => void;
}){
  return(

    <section>
     <h3>Pokemon Seleccionado</h3>
      <ul>
        {
          selectedPokemons.map((p) => (
           <>
            <li key={p.name}>
          {
            <div>
               <img src={p.sprites.front_default} alt={p.name} />
               <p>{p.name}</p>
               <p>{p.types.map((t) => t.type.name).join(", ")}</p>
               <p>Height: {p.height}</p>
               <p>Weight: {p.weight}</p>  
               <button type="button" onClick={() => onDeleted(p)}>Delete</button>
            </div>
          }  
           </li>
           </>
          ))
        }
      </ul>
    </section>
  
  )
  
}

function App() {
  const [pokemons, setPokemons] = useState<{name: string, url: string}[]>([])
  const [selectedPokemons, setSelectedPokemons] = useState<{
    name: string;
    sprites: {front_default: string};
    types: {type: {name: string}}[];
    height: number;
    weight: number;
  }[]
    >([])
  const [textPokemon, setTextPokemon] = useState("")
const [types, setTypes] = useState<string[]>([]);
const [selectedType, setSelectedType] = useState("");


useEffect(() => {
  const stored = localStorage.getItem("selectedPokemons");
  if (stored) {
    setSelectedPokemons(JSON.parse(stored));
  }
}, []);


 useEffect(() => {
   async function run(){
    const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=5") //cambio a 151 
    const data = await response.json()
    console.log(data);

    const PokemonScheme = v.array(
       v.object({
      name : v.string(),
      url: v.string()
    })
    )
    const validated = v.parse(PokemonScheme,data.results)
    setPokemons(validated);
    
  }
  run()
},[])

useEffect(() => {
  async function fetchTypes(){
    const response = await fetch("https://pokeapi.co/api/v2/type/")
      const data = await response.json()
      const typeNames = data.results.map((t: {name: string}) => t.name);
      setTypes(typeNames);
    
  }
  fetchTypes()
},[]);


function onAdd(pokemonDetails: {
  name:string;
  sprites:{front_default: string};
  types:{type: {name: string}}[];
  height: number;
  weight: number;
})
  
  
{
  const updated = [...selectedPokemons, pokemonDetails];
  setSelectedPokemons(updated);
  localStorage.setItem("selectedPokemons", JSON.stringify(updated));
}



function onDeleted(pokemon: {
  name: string;
  sprites: {front_default: string};
  types:{type: {name: string}}[];
  height: number;
  weight: number;

}){
 
  const updated = selectedPokemons.filter((p) => p.name !== pokemon.name);
  setSelectedPokemons(updated);
  localStorage.setItem("selectedPokemons", JSON.stringify(updated));


}

function searchPokemon(e:React.ChangeEvent<HTMLInputElement>){
  //console.log(e.target.value);
setTextPokemon(e.target.value);
}


const results = pokemons.filter((dato) => {
  const matchText = dato.name.toLowerCase().includes(textPokemon.toLowerCase())

if(!selectedType) return matchText;

const selected = selectedPokemons.find((p) => p.name === dato.name)
if(!selected) return false;

return selected.types.some((t) => t.type.name === selectedType) && matchText

})


  return (
    <>
   <div>Pokedex</div>
   <input value={textPokemon} type="text" placeholder='Busca el Pokemon' onChange={searchPokemon}  />
   <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
  <option value="">Todos los tipos</option>
  {types.map((type) => (
    <option key={type} value={type}>{type}</option>
  ))}
</select>
   <section className='pokedex-container'>
    <div className="pokemon-list">
   {results.map((pokemon) => (
    <>
      <Pokemon
       key={pokemon.name} 
       name={pokemon.name} 
       url={pokemon.url} 
       onAdd={(details) => onAdd(details)} 
       isAdded={selectedPokemons.some(p => p.name === pokemon.name)}
       />
    </>
   ))}
   </div>
   <div className="selected-list">
   <PokemonCard selectedPokemons={selectedPokemons} setSelectedPokemons={setSelectedPokemons} onDeleted={onDeleted}/>
   </div>
   </section>
   </>
  )
}

export default App