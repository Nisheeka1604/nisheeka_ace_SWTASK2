import pandas as pd
import json
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
import numpy as np

# --- 1. Read and Prepare Data (Same process as the API for consistency) ---
DATA_FILE_PATH = "backend/verticals_data.json" 

def load_data_for_analysis(vertical_name: str = 'vertical_A'):
    """Loads and prepares data for the recommendation model."""
    try:
        with open(DATA_FILE_PATH, "r") as f:
            data = json.load(f)
            raw_data = data.get(vertical_name, [])
    except FileNotFoundError:
        print(f"Error: Data file not found at {DATA_FILE_PATH}")
        return None

    if not raw_data:
        print(f"No data for {vertical_name}.")
        return None
    
    df = pd.DataFrame(raw_data)
    
    # Simple data cleaning: drop NaNs
    df = df.dropna().reset_index(drop=True)
    
    # Feature Engineering: Convert timestamp to a numerical, time-based feature (seconds elapsed)
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    # Use time delta since the first reading
    time_origin = df['timestamp'].min()
    df['time_sec'] = (df['timestamp'] - time_origin).dt.total_seconds()
    
    print(f"Loaded {len(df)} records for {vertical_name}.")
    return df

# --- 2. Implement the Recommender (Predict Temperature based on Time) ---

def run_linear_recommender(df: pd.DataFrame):
    """
    Implements a Linear Regression model to predict the next sensor reading (Temperature).
    This simulates a simple forecasting recommendation system.
    """
    if 'temperature' not in df.columns or 'time_sec' not in df.columns:
        print("Required columns 'temperature' or 'time_sec' not found.")
        return

    # Define features (X) and target (y)
    X = df[['time_sec']]
    y = df['temperature']

    # Split data for training and testing
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

    # Initialize and train the Linear Regression model
    model = LinearRegression()
    model.fit(X_train, y_train)

    # Evaluate the model
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    
    # Recommendation/Prediction Logic: Predict the temperature for the next time step
    last_time_sec = df['time_sec'].max()
    # Assume the next reading is 3600 seconds (1 hour) later
    next_time_sec = last_time_sec + 3600 
    
    # Predict
    future_time_point = np.array([[next_time_sec]])
    predicted_temperature = model.predict(future_time_point)[0]

    # --- 3. Output Findings ---
    print("\n--- Recommendation System Analysis ---")
    print(f"Model: Simple Linear Regression (Predicting Temperature)")
    print(f"Mean Absolute Error (MAE): {mae:.2f} (lower is better)")
    print(f"Last recorded time (sec): {last_time_sec:.0f}")
    print(f"Predicted Temperature for next hour (Time: {next_time_sec:.0f} sec): {predicted_temperature:.2f} C")
    
    # Add a simple recommendation rule based on prediction
    if predicted_temperature > 26.5:
        print("\n**RECOMMENDATION: ALERT - Predicted temperature exceeds 26.5 C. Check cooling system.**")
    else:
        print("\n**RECOMMENDATION: System temperature is stable and within acceptable range.**")
        
# --- Main Execution ---
if __name__ == "__main__":
    iot_data = load_data_for_analysis('vertical_A')
    if iot_data is not None:
        run_linear_recommender(iot_data)