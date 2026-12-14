# Faculty Evaluation Helper

A Chrome and Edge extension that fills in the CIT University faculty evaluation form with the ratings and comments you choose. You review the answers and submit them yourself.

This is an unofficial student project. It is not affiliated with or endorsed by CIT University. Check that your school allows form-filling tools before using it, and give honest ratings.

## What it does

- Lists the pending evaluations from the table on your own Faculty Evaluation page.
- Lets you rate each section from 1 to 5, or rate every question separately.
- Fills in your four written comments.
- Stops on the comments page so you can review before submitting.

It runs only on `student.cituwits.com`. It does not ask for your password, save your answers, or send them anywhere other than the school's own form.

## Install

1. On this page, click **Code**, then **Download ZIP**, and extract the file.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted folder that contains `manifest.json`.

Keep the folder. The extension stops working if you delete or move it.

## Use

1. Log in to the student portal and open **Student Management > Faculty Evaluation**.
2. Choose your Academic Year and Term, click **SEARCH**, and set **Show entries** to **All**.
3. Click **Evaluation helper** at the bottom right of the page.
4. Choose an evaluation.
5. Enter your ratings:
   - Click a number to give every question in that section the same rating.
   - Or type one rating per question, separated by commas, such as `5,4,4,3,5`.
   - **Same rating for all sections** copies one rating to every section.
6. Write your comments and click **Fill evaluation**.
7. Review your answers, then click **NEXT** and submit the evaluation yourself.

After you submit, the panel opens again for the next evaluation.

| Rating | Meaning |
| --- | --- |
| 5 | Superior or Outstanding |
| 4 | Very Good |
| 3 | Good |
| 2 | Needs Improvement |
| 1 | Poor |

## Troubleshooting

- **The button does not appear:** reload the Faculty Evaluation page and check that the extension is turned on.
- **No pending evaluations found:** choose your Academic Year and Term, then click **SEARCH**.
- **The helper stops with an error:** the form may differ from the one this extension supports. Close the evaluation window and fill it in by hand, or open an issue with the error message. Remove personal information from any screenshots.

## Update

Download the ZIP again, replace the files in your folder, click the reload icon on the extension, and refresh the Faculty Evaluation page.

---

Made by Tech-Wrightttt
