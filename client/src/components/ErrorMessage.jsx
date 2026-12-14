function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-message" role="alert">
      <div>
        <h2>Something went wrong</h2>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button className="secondary-button" type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
