import { categoryHelp } from '../categoryHelp.ts'
import { categories } from '../deck.ts'

export function RulesScreen({ onBack }: { onBack: () => void }) {
  return (
    <main className="screen rules-screen">
      <header className="topbar">
        <button className="btn btn-ghost btn-small" type="button" onClick={onBack}>
          Vissza
        </button>
        <h1>Szabályok</h1>
      </header>
      <article className="prose">
        <p>
          A Refrén pörgős társasjáték a magyar zenéről. Egy készülék elég: a pakli a telefonon van, hálózat nélkül is.
          Énekelni nem kötelező, de egy felismerhető részlet mindig erősebb válasz, mint a puszta cím.
        </p>
        <h2>Egyéni kihívás</h2>
        <p>
          A játékosok sorban kerülnek. A soron lévő felolvassa a kártyát, és válaszol. Ha helyes a megoldás, övé a pont.
          Ha nem tudja, vagy lejár az idő, a többiek rabolhatnak: aki először helyes választ ad, az viszi a pontot. A rablás új parti indításakor kikapcsolható, ilyenkor a kártyára nem jár pont.
        </p>
        <h2>Gyorsasági verseny</h2>
        <p>
          A kártya közös. Mindenki egyszerre gondolkodik, és az kapja a pontot, aki először helyes választ mond. Ha vita van,
          a társaság szavaz. A sorra épülő kártyák kimaradnak: ahol az előző vagy a következő játékosnak kellene
          válaszolnia, vagy egy társat kellene választani.
        </p>
        <h2>Mi számít jónak?</h2>
        <ul>
          <li>Magyar kötődésű dal, előadó, népdal vagy megzenésített vers.</li>
          <li>Ha vita van, a társaság szavaz.</li>
          <li>Szókeresőnél a ragozott alak is jó.</li>
          <li>Ugyanaz a dal egy partiban csak egyszer ér pontot. A címét érdemes feljegyezni.</li>
          <li>A színpados kártyánál nem elég kimondani a címet: a feladatot meg is kell csinálni.</li>
          <li>
            Az éneklős feladatok a beállításokban kérhetők énekléssel, kimondva, vagy kihagyva. Kimondva elég a dal
            címe. A színpados mutatványnál a feladatot ilyenkor is meg kell csinálni.
          </li>
        </ul>
        <h2>Pontok és vége</h2>
        <p>
          Alapból minden kártya a saját pontját éri: a szókereső általában 1, a többi feladat 2, a trükkös feladvány 3. Új parti indításakor át lehet váltani, hogy minden kártya 1 pontot érjen. Egyéni kihívásban a megbeszélt kártyaszám mindenkinek jár, gyorsasági versenyben a teljes partira szól. Időre, a pakli végéig, vagy addig lehet játszani, amíg a társaság a Befejezés gombbal le nem állítja. Az nyer, akinek a legtöbb pontja van.
        </p>
        <p className="fine-print">
          A Refrén önálló játék. Nem a Metronóm hivatalos alkalmazása, és nem annak kártyáit tartalmazza.
        </p>
      </article>
      <h2 id="kategoriak">Kategóriák</h2>
      <p className="category-intro">Melyiknél mit kell csinálni. A kártya szövege mindig a konkrét feladat.</p>
      {categories.map((category) => (
        <section key={category.id} className="panel category-help">
          <h3>{category.label}</h3>
          <p>{categoryHelp[category.id] ?? category.blurb}</p>
        </section>
      ))}
    </main>
  )
}
