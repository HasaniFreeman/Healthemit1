import reactLogo from './assets/react.svg'
import healthLogo from '/healthicon.svg'
import './App.css'
import CountryData from './CountryData'

function App() {
  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={healthLogo} className="logo" alt="Health logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Health Emit</h1>
      <div className="card">
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
      
      {/* Stub component to demonstrate full-stack connection */}
      <CountryData />
    </>
  )
}

export default App
