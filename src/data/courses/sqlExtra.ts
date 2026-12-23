import { Unit } from '../../types';

export const sqlExtraUnits: Unit[] = [
  {
    id: 'sql-u4',
    sectionTitle: 'Sekcja 2 · Modyfikacja danych',
    unitNumber: 4,
    title: 'INSERT, UPDATE i DELETE',
    description: 'Bezpiecznie dodawaj, aktualizuj i usuwaj rekordy w tabelach SQL.',
    guidebook: [
      {
        title: 'Złota zasada UPDATE i DELETE',
        description: 'Zawsze sprawdzaj warunek WHERE, aby nie zmodyfikować lub nie usunąć całej tabeli.',
        code: 'INSERT INTO koty (imie, wiek) VALUES (\'Lola\', 2);\nUPDATE koty SET wiek = 3 WHERE imie = \'Lola\';',
      },
    ],
    nodes: [
      {
        id: 'sql-u4-l1',
        kind: 'lesson',
        title: 'Wstawianie INSERT',
        subtitle: 'Lekcja 1 z 2',
        xpReward: 20,
        exercises: [
          {
            id: 'sql-4-1',
            type: 'code_blocks',
            prompt: 'Ułóż początek zapytania dodającego wiersz do tabeli koty:',
            tokens: ['INSERT', 'INTO', 'koty', '(imie)', 'VALUES', "('Misia')", 'ADD'],
            correctOrder: ['INSERT', 'INTO', 'koty', '(imie)', 'VALUES', "('Misia')"],
            explanation: 'Składnia INSERT INTO tabela (kolumny) VALUES (wartości) dodaje nowy rekord.',
          },
          {
            id: 'sql-4-2',
            type: 'multiple_choice',
            prompt: 'Co się stanie, gdy wykonasz DELETE FROM koty; bez WHERE?',
            options: [
              'Usuniesz wszystkie wiersze z tabeli koty',
              'SQL nic nie zrobi',
              'Usuniesz tylko ostatni wiersz',
              'Usuniesz całą bazę danych',
            ],
            correctIndex: 0,
            explanation: 'Brak klauzuli WHERE oznacza operację na absolutnie wszystkich rekordach tabeli!',
          },
        ],
      },
      {
        id: 'sql-u4-chest',
        kind: 'chest',
        title: 'Skrzynka DML',
        subtitle: 'Bonus rozdziału',
        xpReward: 0,
        fishReward: 35,
        exercises: [],
      },
      {
        id: 'sql-u4-boss',
        kind: 'boss',
        title: 'Test DML',
        subtitle: 'Sprawdzian · +35 XP',
        xpReward: 35,
        exercises: [
          {
            id: 'sql-4-b1',
            type: 'fill_blank',
            prompt: 'Zaktualizuj wiek kota o id = 1:',
            codeTemplate: 'UPDATE koty ___ wiek = 5 WHERE id = 1;',
            options: ['SET', 'VALUES', 'CHANGE', 'TO'],
            answer: 'SET',
            explanation: 'W instrukcji UPDATE nowe wartości przypisujemy po słowie kluczowym SET.',
          },
          {
            id: 'sql-4-b2',
            type: 'type_code',
            prompt: 'Usuń kota o id równym 9:',
            placeholder: 'DELETE FROM koty ...',
            answer: 'DELETE FROM koty WHERE id = 9',
            acceptedAnswers: ['DELETE FROM koty WHERE id = 9;', 'delete from koty where id = 9'],
            explanation: 'Zawsze podawaj warunek WHERE przy usuwaniu konkretnego wiersza.',
          },
          {
            id: 'sql-4-b3',
            type: 'multiple_choice',
            prompt: 'Do czego służy klauzula RETURNING * w PostgreSQL po INSERT?',
            options: [
              'Zwraca właśnie wstawiony wiersz (np. z wygenerowanym id)',
              'Cofa wstawienie wiersza',
              'Usuwa duplikaty',
              'Resetuje licznik sekwencji',
            ],
            correctIndex: 0,
            explanation: 'RETURNING oszczędza dodatkowe zapytanie SELECT zaraz po INSERT lub UPDATE.',
          },
        ],
      },
    ],
  },
  {
    id: 'sql-u5',
    sectionTitle: 'Sekcja 3 · Projektowanie schematu',
    unitNumber: 5,
    title: 'CREATE TABLE i klucze',
    description: 'Definiuj tabele, klucze główne PRIMARY KEY oraz ograniczenia integralności.',
    guidebook: [
      {
        title: 'Ograniczenia kolumn',
        description: 'NOT NULL wymusza wartość, UNIQUE zakazuje duplikatów, PRIMARY KEY identyfikuje wiersz.',
        code: 'CREATE TABLE koty (\n  id INT PRIMARY KEY,\n  imie TEXT NOT NULL\n);',
      },
    ],
    nodes: [
      {
        id: 'sql-u5-l1',
        kind: 'lesson',
        title: 'Klucze i ograniczenia',
        subtitle: 'Lekcja 1 z 1',
        xpReward: 25,
        exercises: [
          {
            id: 'sql-5-1',
            type: 'match_pairs',
            prompt: 'Połącz ograniczenie SQL z jego rolą:',
            pairs: [
              { id: 'c1', left: 'PRIMARY KEY', right: 'Unikalny identyfikator wiersza' },
              { id: 'c2', left: 'NOT NULL', right: 'Pole nie może być puste' },
              { id: 'c3', left: 'UNIQUE', right: 'Zakazuje powtórek wartości' },
              { id: 'c4', left: 'FOREIGN KEY', right: 'Wiąże tabelę z inną tabelą' },
            ],
            explanation: 'Ograniczenia na poziomie bazy chronią spójność danych niezależnie od aplikacji.',
          },
        ],
      },
    ],
  },
  {
    id: 'sql-u6',
    sectionTitle: 'Sekcja 3 · Analiza i wydajność',
    unitNumber: 6,
    title: 'CTE, CASE i indeksy',
    description: 'Pisz czytelne zapytania raportowe z WITH ... AS oraz przyspieszaj wyszukiwanie indeksami.',
    guidebook: [
      {
        title: 'CTE (Common Table Expression)',
        description: 'Blok WITH pozwala nazwać wynik pośredni i utrzymać zapytanie przejrzystym.',
        code: 'WITH mlode AS (\n  SELECT * FROM koty WHERE wiek < 3\n)\nSELECT COUNT(*) FROM mlode;',
      },
    ],
    nodes: [
      {
        id: 'sql-u6-l1',
        kind: 'lesson',
        title: 'Wyrażenie CASE i WITH',
        subtitle: 'Lekcja 1 z 2',
        xpReward: 30,
        exercises: [
          {
            id: 'sql-6-1',
            type: 'fill_blank',
            prompt: 'Rozpocznij wyrażenie CTE (Common Table Expression):',
            codeTemplate: '___ aktywni AS (\n  SELECT id FROM koty WHERE aktywny = true\n)\nSELECT * FROM aktywni;',
            options: ['WITH', 'LET', 'TEMP', 'DEFINE'],
            answer: 'WITH',
            explanation: 'CTE w SQL zawsze definiujemy na początku zapytania słowem kluczowym WITH.',
          },
          {
            id: 'sql-6-2',
            type: 'multiple_choice',
            prompt: 'Co robi funkcja COALESCE(k.opis, "Brak opisu")?',
            options: [
              'Zwraca pierwszy argument różny od NULL',
              'Łączy dwa napisy razem',
              'Zamienia litery na wielkie',
              'Usuwa spacje z tekstu',
            ],
            correctIndex: 0,
            explanation: 'COALESCE świetnie nadaje się do zastępowania wartości NULL wartością domyślną.',
          },
        ],
      },
      {
        id: 'sql-u6-chest',
        kind: 'chest',
        title: 'Korona SQL',
        subtitle: 'Skarb finałowy',
        xpReward: 0,
        fishReward: 60,
        exercises: [],
      },
    ],
  },
];
