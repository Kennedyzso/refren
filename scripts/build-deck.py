#!/usr/bin/env python3
"""Build the Refrén deck from the two source files, without overlapping prompts."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JSON_PATH = ROOT / "data-src" / "magyar_zenei_partijatek_300.json"
SPEC_PATH = ROOT / "data-src" / "magyar_zenei_partijatek_200_kartya_agent_spec.txt"
OUT_PATH = ROOT / "src" / "data" / "cards.json"

CATEGORIES = [
    ("szo", "Szó a dalban", "Egy adott szó hangzik el a dalszövegben."),
    ("eloado", "Előadók", "Dal egy adott előadótól vagy zenekartól."),
    ("elobetu", "Előadó kezdőbetűje", "Egy előadó vagy zenekar, akinek a neve a megadott betűvel kezdődik."),
    ("hangulat", "Hangulat", "Téma, érzelem, helyzet."),
    ("szerelem", "Szerelem", "Vallomás, hiány, féltékenység."),
    ("buli", "Buli", "Közös ének, tánc, karaoke."),
    ("korszak", "Korszak és műfaj", "Évtizedek és stílusok."),
    ("utazas", "Utazás", "Város, ország, út."),
    ("helyzet", "Élethelyzet", "A dal hol és kinek szól."),
    ("trukk", "Trükkös feladvány", "A cím vagy a részlet a kulcs."),
    ("tempo", "Tempó", "Lassú, gyors, felismerhető hangzás."),
    ("betu", "Kezdőbetű", "A cím egy adott betűvel kezdődik."),
    ("szinpad", "Színpad", "Dúdolás, utánzás, közös mutatvány."),
]

LABELS = {cid: label for cid, label, _ in CATEGORIES}

# Spec card ids that do not repeat a question already in the 300-card deck.
SPEC_CATEGORY = {
    "051": "szerelem",
    "052": "szerelem",
    "054": "szerelem",
    "055": "szerelem",
    "056": "szerelem",
    "057": "szerelem",
    "058": "szerelem",
    "059": "szerelem",
    "060": "szerelem",
    "061": "szerelem",
    "062": "szerelem",
    "063": "szerelem",
    "064": "szerelem",
    "065": "szerelem",
    "066": "szerelem",
    "067": "szerelem",
    "070": "szerelem",
    "071": "buli",
    "072": "buli",
    "076": "buli",
    "078": "buli",
    "080": "buli",
    "081": "buli",
    "082": "buli",
    "083": "buli",
    "084": "buli",
    "085": "buli",
    "086": "buli",
    "087": "buli",
    "088": "buli",
    "089": "buli",
    "093": "helyzet",
    "103": "helyzet",
    "109": "utazas",
    "110": "utazas",
    "112": "utazas",
    "117": "utazas",
    "119": "utazas",
    "133": "korszak",
    "137": "korszak",
    "138": "korszak",
    "139": "korszak",
    "140": "szinpad",
    "141": "hangulat",
    "142": "hangulat",
    "143": "hangulat",
    "144": "hangulat",
    "146": "hangulat",
    "147": "hangulat",
    "148": "hangulat",
    "150": "hangulat",
    "151": "hangulat",
    "152": "hangulat",
    "153": "hangulat",
    "154": "hangulat",
    "167": "trukk",
    "169": "trukk",
    "171": "trukk",
    "175": "szinpad",
    "176": "tempo",
    "177": "tempo",
    "178": "tempo",
    "179": "tempo",
    "181": "szinpad",
    "182": "szinpad",
    "183": "szinpad",
    "184": "szinpad",
    "185": "szinpad",
    "186": "szinpad",
    "187": "szinpad",
    "188": "szinpad",
    "189": "szinpad",
    "190": "szinpad",
    "191": "szinpad",
    "192": "szinpad",
    "193": "szinpad",
    "194": "szinpad",
    "195": "szinpad",
    "196": "szinpad",
    "197": "szinpad",
    "198": "szinpad",
    "199": "szinpad",
    "200": "szinpad",
}

PERFORM_IDS = {
    "140",
    "175",
    "181",
    "182",
    "183",
    "184",
    "185",
    "186",
    "187",
    "188",
    "189",
    "190",
    "191",
    "192",
    "193",
    "194",
    "195",
    "196",
    "197",
    "199",
    "200",
}

HARD_KORSZAK = {270, 277, 279, 280, 282}

TURN_ORDER_IDS = {"184", "185", "186", "193", "194", "195", "197"}

JSON_CATEGORY = {
    "szoasszociacio": "szo",
    "eloadok_zenekarok": "eloado",
    "hangulat_elethelyzet": "hangulat",
    "korszak_mufaj": "korszak",
    "specialis_kihivasok": "trukk",
}

DIFF_MAP = {"KÖNNYŰ": "konnyu", "KÖZEPES": "kozepes", "NEHÉZ": "nehez"}

NEW_CARDS = [
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amit zuhanyzás közben el szoktak énekelni!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, ami egy stadionban vagy sporteseményen is felcsendülhetne!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy tábortüzi, gitáros, közös éneklős dalt!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy gyerekdalt vagy mondókát, amit a társaság nagy része ismer!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy szilveszteri vagy újévi hangulatú dalt!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amit egy vasárnapi ebédhez tennél fel!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amiben valaki útnak indul!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amiben valaki hosszú idő után hazatér!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címe pontosan két szóból áll!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címe pontosan három szóból áll!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címében szerepel az „és” szó!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címe egy igével kezdődik!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címében egy évszak szerepel!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címében egy foglalkozás szerepel!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címe legfeljebb négy betű!"),
    ("tempo", "kozepes", 2, "name", "Mondj egy dalt, aminek a bevezetője ének nélkül is felismerhető!"),
    ("tempo", "kozepes", 2, "name", "Mondj egy dalt, ami tapsra vagy tenyeres ritmusra épül!"),
    ("szinpad", "nehez", 2, "perform", "Tapsold vagy dobold el egy ismert dal ritmusát! A többiek találják ki."),
    ("szinpad", "nehez", 2, "perform", "Tátogj el egy refrént hang nélkül! A többiek találják ki a dalt."),
    ("szinpad", "nehez", 2, "perform", "Énekelj egy bulidalt halkan, altatódalként!"),
    ("szinpad", "nehez", 2, "perform", "Énekelj egy popdalt operaénekesként!"),
    ("szinpad", "nehez", 2, "perform", "Énekelj egy ismert dalt robotikus, gépies hangon!"),
    ("szinpad", "nehez", 2, "perform", "Mutasd el a dal lüktetését tánccal, és csak utána mondd meg a címet!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amit egy házaspár együtt énekel!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amit egy testvérpár énekel!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amit egy apa és a lánya énekel!"),
    ("helyzet", "kozepes", 2, "name", "Mondj egy dalt, amit egy anya és a fia énekel!"),
    ("utazas", "kozepes", 2, "name", "Nevezz meg egy dalt, amiben egy balatoni helység neve hangzik el!"),
    ("utazas", "kozepes", 2, "name", "Mondj egy dalt, amiben egy budapesti városrész vagy kerület neve hangzik el!"),
    ("utazas", "kozepes", 2, "name", "Mondj egy dalt, amiben egy magyar hegység neve szerepel!"),
    ("utazas", "nehez", 3, "name", "Mondj egy dalt, amiben egy magyar város neve szerepel, és nem Budapest!"),
    ("utazas", "kozepes", 2, "name", "Mondj egy dalt, amiben egy folyó neve szerepel, és nem a Duna!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, amiben egy hónap neve hangzik el!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, amiben egy hét egyik napja hangzik el!"),
    ("trukk", "nehez", 3, "name", "Mondj egy dalt, aminek a címében egy csillagjegy neve szerepel!"),
]

LETTERS = ["A", "Á", "B", "C", "E", "H", "K", "L", "M", "N", "O", "P", "R", "S", "T", "V"]

# Name a song by an artist whose name starts with the letter. Distinct from title initials.
ARTIST_LETTERS = ["A", "Á", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "R", "S", "T", "V", "Z"]

# Words the 300-card deck does not already ask for. Headlines stay uppercase, like the other word cards.
EXTRA_WORDS = [
    ("konnyu", 1, "HÉTVÉGE"),
    ("konnyu", 1, "PÉNTEK"),
    ("konnyu", 1, "SZOMBAT"),
    ("konnyu", 1, "VASÁRNAP"),
    ("konnyu", 1, "TISZA"),
    ("konnyu", 1, "RÉGI"),
    ("konnyu", 1, "VALAMI"),
    ("konnyu", 1, "BOLOND"),
    ("konnyu", 1, "GYERE"),
    ("konnyu", 1, "HÍD"),
    ("konnyu", 1, "HAZA"),
    ("konnyu", 1, "MAGYAR"),
    ("konnyu", 1, "LAKODALOM"),
    ("kozepes", 2, "MIÉRT"),
    ("kozepes", 2, "HOL VAN"),
    ("kozepes", 2, "MENYASSZONY"),
    ("kozepes", 2, "VŐLEGÉNY"),
    ("kozepes", 2, "KOS"),
    ("kozepes", 2, "BIKA"),
    ("kozepes", 2, "IKREK"),
    ("kozepes", 2, "RÁK"),
    ("kozepes", 2, "OROSZLÁN"),
    ("kozepes", 2, "SZŰZ"),
    ("kozepes", 2, "MÉRLEG"),
    ("kozepes", 2, "SKORPIÓ"),
    ("kozepes", 2, "NYILAS"),
    ("kozepes", 2, "BAK"),
    ("kozepes", 2, "VÍZÖNTŐ"),
    ("kozepes", 2, "HALAK"),
]


def fold(value: str) -> str:
    text = value.lower().replace("„", " ").replace("”", " ").replace('"', " ")
    text = re.sub(r"[^\w]+", " ", text, flags=re.UNICODE)
    return re.sub(r"\s+", " ", text).strip()


def hint_for(kind: str, layout: str) -> str:
    if layout == "keyword":
        return ""
    if layout == "artist":
        return "Elég egy felismerhető dalrészlet."
    if kind == "perform":
        return ""
    return ""


def seconds_for(kind: str, difficulty: str) -> int:
    if kind == "perform":
        return 18
    if difficulty == "konnyu":
        return 8
    if difficulty == "nehez":
        return 12
    return 11


def make_card(
    *,
    card_id: str,
    category_id: str,
    difficulty: str,
    points: int,
    kind: str,
    layout: str,
    kicker: str,
    headline: str,
    prompt: str,
    hint: str | None = None,
    needs_turn_order: bool = False,
) -> dict:
    return {
        "id": card_id,
        "categoryId": category_id,
        "category": LABELS[category_id],
        "difficulty": difficulty,
        "points": points,
        "seconds": seconds_for(kind, difficulty),
        "kind": kind,
        "layout": layout,
        "kicker": kicker,
        "headline": headline,
        "prompt": prompt,
        "hint": hint or hint_for(kind, layout),
        "needsTurnOrder": needs_turn_order,
    }


def parse_spec() -> dict[str, dict]:
    found: dict[str, dict] = {}
    pattern = re.compile(
        r"^(\d{3})\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(.+?)\s*$"
    )
    for line in SPEC_PATH.read_text(encoding="utf-8").splitlines():
        match = pattern.match(line.strip())
        if not match:
            continue
        cid, _cat, diff, points, _time, prompt = match.groups()
        found[cid] = {
            "difficulty": DIFF_MAP[diff.strip()],
            "points": int(points),
            "prompt": prompt.strip(),
        }
    return found


def main() -> None:
    source = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    spec = parse_spec()
    missing = sorted(set(SPEC_CATEGORY) - set(spec))
    if missing:
        raise SystemExit(f"Missing spec ids: {missing}")

    cards: list[dict] = []
    seen: set[str] = set()

    def add(card: dict) -> None:
        key = fold(card["prompt"])
        if not key:
            raise SystemExit(f"Empty prompt: {card['id']}")
        if key in seen:
            raise SystemExit(f"Overlapping prompt: {card['id']} :: {card['prompt']}")
        seen.add(key)
        cards.append(card)

    for block in source["kategoriak"]:
        category_id = JSON_CATEGORY[block["kategoria_id"]]
        for task in block["feladatok"]:
            prompt = task["feladat"].strip()
            number = int(task["id"])
            if category_id == "szo":
                word = prompt.split("szó:", 1)[1].strip().rstrip("!").strip()
                add(
                    make_card(
                        card_id=f"szo-{number:03d}",
                        category_id=category_id,
                        difficulty="konnyu",
                        points=1,
                        kind="name",
                        layout="keyword",
                        kicker="MONDJ EGY DALT, AMIBEN SZEREPEL:",
                        headline=word,
                        prompt=prompt,
                    )
                )
            elif category_id == "eloado":
                name = prompt.split(":", 1)[1].strip().rstrip("!").strip()
                add(
                    make_card(
                        card_id=f"elo-{number:03d}",
                        category_id=category_id,
                        difficulty="kozepes",
                        points=2,
                        kind="name",
                        layout="artist",
                        kicker="MONDJ EGY DALT ETTŐL AZ ELŐADÓTÓL:",
                        headline=name,
                        prompt=prompt,
                    )
                )
            elif category_id == "korszak":
                hard = number in HARD_KORSZAK
                add(
                    make_card(
                        card_id=f"kor-{number:03d}",
                        category_id=category_id,
                        difficulty="nehez" if hard else "kozepes",
                        points=3 if hard else 2,
                        kind="name",
                        layout="prompt",
                        kicker="KORSZAK ÉS MŰFAJ",
                        headline=prompt,
                        prompt=prompt,
                    )
                )
            elif category_id == "trukk":
                add(
                    make_card(
                        card_id=f"trk-{number:03d}",
                        category_id=category_id,
                        difficulty="nehez",
                        points=3,
                        kind="name",
                        layout="prompt",
                        kicker="TRÜKKÖS FELADVÁNY",
                        headline=prompt,
                        prompt=prompt,
                    )
                )
            else:
                add(
                    make_card(
                        card_id=f"han-{number:03d}",
                        category_id=category_id,
                        difficulty="kozepes",
                        points=2,
                        kind="name",
                        layout="prompt",
                        kicker="HANGULAT",
                        headline=prompt,
                        prompt=prompt,
                    )
                )

    for spec_id, category_id in SPEC_CATEGORY.items():
        item = spec[spec_id]
        kind = "perform" if spec_id in PERFORM_IDS else "name"
        add(
            make_card(
                card_id=f"spec-{spec_id}",
                category_id=category_id,
                difficulty=item["difficulty"],
                points=item["points"],
                kind=kind,
                layout="prompt",
                kicker=LABELS[category_id].upper(),
                headline=item["prompt"],
                prompt=item["prompt"],
                needs_turn_order=spec_id in TURN_ORDER_IDS,
            )
        )

    for index, (category_id, difficulty, points, kind, prompt) in enumerate(NEW_CARDS, start=1):
        add(
            make_card(
                card_id=f"uj-{index:03d}",
                category_id=category_id,
                difficulty=difficulty,
                points=points,
                kind=kind,
                layout="prompt",
                kicker=LABELS[category_id].upper(),
                headline=prompt,
                prompt=prompt,
            )
        )

    for index, (difficulty, points, word) in enumerate(EXTRA_WORDS, start=1):
        prompt = f"Mondj egy dalt, amiben szerepel a szó: {word}!"
        add(
            make_card(
                card_id=f"szo-extra-{index:02d}",
                category_id="szo",
                difficulty=difficulty,
                points=points,
                kind="name",
                layout="keyword",
                kicker="MONDJ EGY DALT, AMIBEN SZEREPEL:",
                headline=word,
                prompt=prompt,
            )
        )

    for index, letter in enumerate(ARTIST_LETTERS, start=1):
        prompt = f"Mondj egy dalt olyan előadótól vagy zenekartól, akinek a neve {letter} betűvel kezdődik!"
        add(
            make_card(
                card_id=f"elobetu-{index:02d}",
                category_id="elobetu",
                difficulty="kozepes",
                points=2,
                kind="name",
                layout="keyword",
                kicker="MONDJ EGY DALT OLYAN ELŐADÓTÓL, AKINEK A NEVE EZZEL KEZDŐDIK:",
                headline=letter,
                prompt=prompt,
                hint="Az előadó vagy a zenekar nevének első betűje számít. Az Á nem ugyanaz, mint az A.",
            )
        )

    for index, letter in enumerate(LETTERS, start=1):
        prompt = f"Mondj egy dalt, aminek a címe {letter} betűvel kezdődik!"
        add(
            make_card(
                card_id=f"betu-{index:02d}",
                category_id="betu",
                difficulty="kozepes",
                points=2,
                kind="name",
                layout="keyword",
                kicker="MONDJ EGY DALT, AMINEK A CÍME EZZEL KEZDŐDIK:",
                headline=letter,
                prompt=prompt,
                hint="A cím kezdőbetűje számít.",
            )
        )

    counts: dict[str, int] = {}
    for card in cards:
        counts[card["categoryId"]] = counts.get(card["categoryId"], 0) + 1

    payload = {
        "name": "Refrén",
        "categories": [
            {"id": cid, "label": label, "blurb": blurb, "count": counts.get(cid, 0)}
            for cid, label, blurb in CATEGORIES
        ],
        "cards": cards,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"cards {len(cards)}")
    for cid, label, _ in CATEGORIES:
        print(f"  {counts.get(cid, 0):3d}  {label}")


if __name__ == "__main__":
    main()
