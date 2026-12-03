"""以多項式樸素貝氏模型分類繁體中文 Issue 標題。"""

import argparse
import csv
import html
import math
import os
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read_rows(filename):
    with (ROOT / filename).open(encoding="utf-8", newline="") as source:
        return list(csv.DictReader(source))


def tokens(title):
    text = unicodedata.normalize("NFKC", title).lower()
    features = []
    for match in re.finditer(r"[\u3400-\u9fff]+|[a-z0-9]+", text):
        chunk = match.group()
        if chunk.isascii():
            features.append(chunk)
        else:
            features.extend(chunk)
            features.extend(chunk[i:i + 2] for i in range(len(chunk) - 1))
    return features


class Classifier:
    def __init__(self, rows):
        self.documents = Counter()
        self.words = defaultdict(Counter)
        self.vocabulary = set()
        for row in rows:
            label = row["label"]
            words = tokens(row["title"])
            self.documents[label] += 1
            self.words[label].update(words)
            self.vocabulary.update(words)

    def predict(self, title):
        known = [word for word in tokens(title) if word in self.vocabulary]
        if not known:
            return "待人工確認"
        scores = {}
        for label, counts in self.words.items():
            denominator = counts.total() + len(self.vocabulary)
            prior = self.documents[label] / self.documents.total()
            scores[label] = math.log(prior) + sum(
                math.log((counts[word] + 1) / denominator) for word in known
            )
        ranked = sorted(scores, key=scores.get, reverse=True)
        if len(ranked) > 1 and math.isclose(scores[ranked[0]], scores[ranked[1]]):
            return "待人工確認"
        return ranked[0]


def evaluate(model):
    rows = read_rows("test.csv")
    correct = 0
    for row in rows:
        prediction = model.predict(row["title"])
        correct += prediction == row["label"]
        print(f'{row["title"]} | 人工標籤：{row["label"]} | 預測標籤：{prediction}')
    return f"測試結果：答對 {correct}/{len(rows)} 題（正確率 {correct / len(rows):.1%}）。"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("title", nargs="?", help="繁體中文 Issue 標題")
    parser.add_argument("--evaluate", action="store_true", help="顯示測試結果")
    args = parser.parse_args()
    title = args.title if args.title is not None else os.getenv("ISSUE_TITLE")
    if title is None and not args.evaluate:
        parser.error("請輸入標題或使用 --evaluate。")
    model = Classifier(read_rows("train.csv"))
    summary = []
    if title is not None:
        label = model.predict(title)
        if output_path := os.getenv("GITHUB_OUTPUT"):
            with open(output_path, "a", encoding="utf-8") as output:
                output.write(f"label={label}\n")
        summary.extend(["## Issue 標題分類", f"<pre>{html.escape(title)}</pre>", f"**建議標籤**：{label}"])
        print(f"建議標籤：{label}")
    if args.evaluate:
        result = evaluate(model)
        summary.append(result)
        print(result)
    if path := os.getenv("GITHUB_STEP_SUMMARY"):
        with open(path, "a", encoding="utf-8") as output:
            output.write("\n\n".join(summary) + "\n")


if __name__ == "__main__":
    main()
