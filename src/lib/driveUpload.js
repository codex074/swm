export async function uploadToDrive(file, scriptUrl) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            try {
                const payload = {
                    filename: file.name,
                    file: reader.result // Base64 string
                };

                // Use fetch with 'no-cors' mode is tricky because we need the response.
                // Google Apps Script Web App simply echoing JSON is best handled with redirect follow.
                // However, standard fetch to GAS often has CORS issues if not handled perfectly.
                // 'text/plain' content type is a workaround to avoid preflight OPTIONS check sometimes.

                const response = await fetch(scriptUrl, {
                    method: 'POST',
                    body: JSON.stringify(payload),
                    headers: {
                        "Content-Type": "text/plain;charset=utf-8",
                    },
                });

                const data = await response.json();
                if (data.status === 'success') {
                    resolve(data.url);
                } else {
                    reject(data.message);
                }
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = error => reject(error);
    });
}
