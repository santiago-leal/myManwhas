export default function Header({ total, reading, auth, syncMsg, configured, onLogin, onLogout }) {
  return (
    <header>
      <div className="head-in">
        <div className="logo">M</div>
        <div>
          <h1>Mis Manhwas</h1>
          <div className="sub">{total} manhwas · {reading} leyendo</div>
        </div>
        {configured && (
          <div className="acct">
            {auth ? (
              <>
                <span className="who" title={auth.email}>
                  ☁ {auth.email}<br />{syncMsg}
                </span>
                <button onClick={onLogout}>Salir</button>
              </>
            ) : (
              <button className="primary" onClick={onLogin}>Iniciar sesión</button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
