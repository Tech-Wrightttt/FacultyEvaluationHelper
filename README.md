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

**Start on the Faculty Evaluation page with the faculty table showing.** The helper reads the teachers from that table, so it cannot start without it.

1. Log in to WITS and open **Student Management > Faculty Evaluation**.
2. Choose your Academic Year and Term, click **SEARCH**, and set **Show entries** to **All**.
3. Click **Evaluation helper** at the bottom right of the page.
4. Choose the professor you want to evaluate.
5. Enter your ratings:
   - Click a number to give every question in that section the same rating.
   - Or type one rating per question, separated by commas, such as `5,4,4,3,5`.
   - **Same rating for all sections** copies one rating to every section.
6. Write all four comments. The form requires every one.
7. Check that the right professor is selected, then click **Fill evaluation** to confirm.
8. Wait for the "Filled in" message, click **OK**, and review your answers.
9. **Click NEXT and then SAVE yourself.** The helper does not do this for you, and the evaluation does not go through until you do.
10. Check that the professor's row in the table now shows a date under **Date and Time Submitted**.

After you submit, the panel opens again for the next evaluation.

**If WITS lags or gets stuck, always refresh the page** and start again from the faculty table. Refreshing clears anything you typed in the helper, so keep a copy of long comments.

| Rating | Meaning |
| --- | --- |
| 5 | Superior or Outstanding |
| 4 | Very Good |
| 3 | Good |
| 2 | Needs Improvement |
| 1 | Poor |

## Troubleshooting

- **WITS is slow or the helper seems stuck:** refresh the page, wait for the faculty table to load, and try again.
- **The button does not appear:** reload the Faculty Evaluation page and check that the extension is turned on.
- **No pending evaluations found:** choose your Academic Year and Term, then click **SEARCH**.
- **The helper stops with an error:** the form may differ from the one this extension supports. Close the evaluation window and fill it in by hand, or open an issue with the error message. Remove personal information from any screenshots.

## Update

Download the ZIP again, replace the files in your folder, click the reload icon on the extension, and refresh the Faculty Evaluation page.

## Disclaimer

This project is for educational use only. It is provided "as is", without warranty of any kind. It is not affiliated with, endorsed by, or sponsored by CIT University.

You are responsible for how you use it, for following your school's rules and policies, and for the accuracy and honesty of every evaluation you submit. To the extent permitted by law, the author is not liable for any loss, damage, or disciplinary action that results from using it.

---

Made by Tech-Wrightttt
