const Loader = ({ fullPage = false, text = 'Loading...' }) => {
  if (fullPage) {
    return (
      <div className="page-loader">
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 40, height: 40,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 900, color: 'white',
              boxShadow: '0 8px 30px rgba(99,102,241,0.5)'
            }}>C</div>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f1f5f9' }}>ComplaintPro</span>
          </div>
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="loader-container">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
};

export default Loader;
