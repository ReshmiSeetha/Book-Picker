import React from 'react';
import { useState } from "react";
import './App.css';

function Navbar({ setResultText, setLoading, setAuthor }) {

  const [genres, setGenres] = useState([]);
  const [open, setOpen] = useState(false);

  const loadGenres = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/genreList");      // same-origin or proxied URL
      if (!res.ok) throw new Error("Failed to load genres");

      const data = await res.json();              // data = [ "Fantasy\nSci-Fi\n..." ]
      const list = (data[0] || "")
        .split("\n")
        .map(g => g.trim())
        .filter(g => g.length > 0);

      setGenres(list);                            // ["Fantasy", "Sci‑Fi", ...]
    } catch (e) {
      console.error(e);
    }
  };

  const handleGenreClick = () => {
    setOpen(!open);
    if (genres.length === 0) {
      loadGenres();                               // lazy-load on first click
    }
  };

  const handleGenreSelect = async (genre) => {
  try{
    setLoading(true);
    const res = await fetch(`http://localhost:8080/api/genre?type=${encodeURIComponent(genre)}`);
    const text = await res.text();
    console.debug('genre raw response:', text);
    const info = parseBookInfo(text);
    console.debug('parsed info:', info);
    setResultText(info); 
    }catch(e){
      console.error(e);
      setResultText("Error while fetching recommendation");
    } finally{
      setLoading(false);
      setAuthor(false);
    }
  };

  const handleAuthorSelect = async () => {
    try{
      setLoading(true);
      const res = await fetch(`http://localhost:8080/api/author`);
      const text = await res.text();
      const info = parseBookInfo(text);
      setAuthor(true);
      setResultText(info); 
      }
      catch(e){
        console.error(e);
        setResultText("Error while fetching recommendation");
      } finally{
        setLoading(false);
      }
  }

  function parseBookInfo(raw) {
    // Line-oriented parser: split raw text into lines, detect lines that
    // start with one of the known labels and collect the following lines
    // as the value (supports multi-line values). This is robust when the
    // backend sometimes omits labels, uses different spacing, or places
    // values on subsequent lines.
    const labels = [
      "Book Name",
      "Author",
      "Released Year",
      "Good Reads Rating",
      "Popular Review by other Author",
      "Why you should read it",
      "Why this Author is Suggested",
    ];

    const labelTokens = labels.map(l => l.toLowerCase());
    const result = {};

    // Normalize newlines and split into lines
    const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const lines = normalized.split('\n');

    let currentLabel = null;
    for (let rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        // preserve blank lines inside a value as a newline
        if (currentLabel) result[currentLabel] += '\n';
        continue;
      }

      // Check if the line starts with any known label token (case-insensitive)
      let matched = false;
      for (let i = 0; i < labels.length; i++) {
        const token = labels[i];
        const regex = new RegExp('^' + token.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\s*:\\s*(.*)$', 'i');
        const m = line.match(regex);
        if (m) {
          // start a new label value
          currentLabel = labels[i];
          result[currentLabel] = (m[1] || '').trim();
          matched = true;
          break;
        }
      }

      if (!matched) {
        // line does not start with a label — append to current label's value
        if (currentLabel) {
          // add a space between lines if the current value isn't empty and
          // the previous character isn't a newline
          if (result[currentLabel].endsWith('\n') || result[currentLabel] === '') {
            result[currentLabel] += line;
          } else {
            result[currentLabel] += ' ' + line;
          }
        }
      }
    }

    // Trim all collected values
    Object.keys(result).forEach(k => { result[k] = result[k].trim(); });

    return result;
  }


  return (
    <>
      <nav className='navBar'>
        <div className='pickBook'>Pick a Book</div>
        <ul className='navLinks'>
          <li className='has-dropdown' onClick={handleGenreClick}>Genre
            {open && (
              <ul className="dropdown">
                {genres.map(g => (
                  <li key={g} onClick={() => handleGenreSelect(g)}>{g}</li>
                ))}
              </ul>
            )}
          </li>
          <li onClick={() => handleAuthorSelect()}>Author</li>
          <li className='has-dropdown' onClick={handleGenreClick}>Latest
            {open && (
              <ul className="dropdown">
                {genres.map(g => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            )}
          </li>
          <li>Award-Winning</li>
        </ul>
      </nav>
    </>
    
  );
}

function Page() {
  const [resultText, setResultText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAuthor, setAuthor] = useState(false);
  return (
    <>
    <Navbar setResultText={setResultText} setLoading={setLoading} setAuthor={setAuthor} />
      <main className="answerBoard">
        <div className="content">
          <h2>Welcome to Pick a book</h2>
          {loading ? (
            <p>Loading recommendation...</p>
          ) : resultText ? (
            <>
              <p>
                <strong>Book Name: </strong>
                {typeof resultText === 'object' ? resultText["Book Name"] : resultText}
              </p>
              <p>
                <strong>Author: </strong>
                {typeof resultText === 'object' ? resultText["Author"] : ""}
              </p>
              <p>
                <strong>Released Year: </strong>
                {typeof resultText === 'object' ? resultText["Released Year"] : ""}
              </p>
              <p>
                <strong>Good Reads Rating: </strong>
                {typeof resultText === 'object' ? resultText["Good Reads Rating"] : ""}
              </p>
              { isAuthor? null :
              <p>
                <strong>Popular Review by other Author: </strong>
                {typeof resultText === 'object' ? resultText["Popular Review by other Author"] : ""}
              </p>}
              { isAuthor? null : <p>
                <strong>Why you should read it: </strong>
                {typeof resultText === 'object' ? resultText["Why you should read it"] : ""}
              </p>}
              { isAuthor?  <p>
                <strong>Why this Author is Suggested: </strong>
                {typeof resultText === 'object' ? resultText["Why this Author is Suggested"] : ""}
              </p> : null}
            </>
          ) : <p>
                Please select a menu to get a book recommendation.
              </p>}
        </div>
      </main>
    </>
  );
}

const App = () => (
  <>
    <Page />
  </>
);

export default App;