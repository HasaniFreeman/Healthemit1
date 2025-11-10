import './App.css';
import HomePage from './pages/HomePage';

// I think it would be easier to do just like A2 for our App and add components after another
// Like TripPlanner, RouteData, Map and so on... 
// I don't think we ever learned navigation within React anyways
function App() {
  return (
    <div className="app">
      <HomePage />
    </div>
  );
}

export default App;