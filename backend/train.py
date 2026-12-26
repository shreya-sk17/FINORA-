
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, classification_report
import joblib

# Sample training data for Finora
data = [
    # Food
    ("swiggy food order", "Food"),
    ("zomato restaurant", "Food"),
    ("dominos pizza", "Food"),
    ("mcdonalds burger", "Food"),
    ("restaurant dinner", "Food"),
    ("cafe coffee", "Food"),
    ("blinkit groceries", "Food"),
    ("zepto groceries", "Food"),
    ("food delivery", "Food"),
    ("restaurant order", "Food"),

    # Shopping
    ("amazon shopping", "Shopping"),
    ("flipkart electronics", "Shopping"),
    ("myntra clothing", "Shopping"),
    ("ajio fashion", "Shopping"),
    ("meesho order", "Shopping"),
    ("online shopping", "Shopping"),
    ("shopping mall", "Shopping"),
    ("electronics purchase", "Shopping"),
    ("clothing store", "Shopping"),
    ("amazon marketplace", "Shopping"),

    # Transport
    ("uber ride", "Transport"),
    ("ola cab", "Transport"),
    ("rapido bike", "Transport"),
    ("metro recharge", "Transport"),
    ("petrol pump", "Transport"),
    ("fuel station", "Transport"),
    ("bus ticket", "Transport"),
    ("train booking", "Transport"),
    ("parking payment", "Transport"),
    ("cab booking", "Transport"),

    # Entertainment
    ("netflix subscription", "Entertainment"),
    ("spotify premium", "Entertainment"),
    ("prime video", "Entertainment"),
    ("movie tickets", "Entertainment"),
    ("cinema booking", "Entertainment"),
    ("gaming subscription", "Entertainment"),
    ("concert tickets", "Entertainment"),
    ("music subscription", "Entertainment"),
    ("hotstar subscription", "Entertainment"),
    ("youtube premium", "Entertainment"),

    # Bills
    ("electricity bill", "Bills"),
    ("water bill payment", "Bills"),
    ("airtel recharge", "Bills"),
    ("jio mobile recharge", "Bills"),
    ("wifi broadband bill", "Bills"),
    ("internet bill", "Bills"),
    ("gas cylinder", "Bills"),
    ("mobile postpaid bill", "Bills"),
    ("telephone bill", "Bills"),
    ("utility payment", "Bills"),

    # Healthcare
    ("apollo pharmacy", "Healthcare"),
    ("hospital payment", "Healthcare"),
    ("doctor consultation", "Healthcare"),
    ("medical store", "Healthcare"),
    ("medicine purchase", "Healthcare"),
    ("lab test", "Healthcare"),
    ("health checkup", "Healthcare"),
    ("clinic appointment", "Healthcare"),
    ("medical bill", "Healthcare"),
    ("pharmacy order", "Healthcare"),
]

df = pd.DataFrame(data, columns=["description", "category"])

X_train, X_test, y_train, y_test = train_test_split(
    df["description"],
    df["category"],
    test_size=0.2,
    random_state=42,
    stratify=df["category"]
)

# Build the ML pipeline
model = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
    ("classifier", LogisticRegression(max_iter=1000))
])

# Train
model.fit(X_train, y_train)

# Evaluate
predictions = model.predict(X_test)

print("Finora ML Model Training Complete!")
print("Accuracy:", round(accuracy_score(y_test, predictions) * 100, 2), "%")
print("\nClassification Report:")
print(classification_report(y_test, predictions, zero_division=0))

# Save model
joblib.dump(model, "expense_model.joblib")

print("\nModel saved as expense_model.joblib")
