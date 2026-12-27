const descriptions = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewRating({ defaultValue }: { defaultValue?: number }) {
  return (
    <fieldset className="review-rating">
      <legend className="label">Your rating</legend>
      <div className="rating-options">
        {descriptions.map((description, index) => {
          const value = index + 1;
          return (
            <label key={value} className="rating-option">
              <input
                type="radio"
                name="rating"
                value={value}
                defaultChecked={defaultValue === value}
                required
                aria-label={`${value} ${value === 1 ? "star" : "stars"} — ${description}`}
              />
              <svg aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.5" strokeLinejoin="round">
                <path d="m12 2.8 2.8 5.9 6.5.9-4.7 4.6 1.1 6.5-5.7-3.1-5.7 3.1 1.1-6.5-4.7-4.6 6.5-.9Z" />
              </svg>
              <span aria-hidden="true" className="rating-caption">{value} of 5 · {description}</span>
            </label>
          );
        })}
        <span aria-hidden="true" className="rating-hint">Choose a star</span>
      </div>
    </fieldset>
  );
}
