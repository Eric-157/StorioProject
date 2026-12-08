import PageList from "./PageList";

function App() {
    return (
        <div>
            <h1>Storio</h1>
            <p><a href={`${import.meta.env.BASE_URL}Home.html`}>Play the game</a></p>
            <PageList />
        </div>
    );
}

export default App;