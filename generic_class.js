// generic_class.js
import { GoogleAuth } from "google-auth-library";
import fs from "fs";

const issuerId = "3388000000023036933"; // your issuer ID from Wallet Console
const classSuffix = "my_demo_class4";
const classId = `${issuerId}.${classSuffix}`;

const baseUrl = "https://walletobjects.googleapis.com/walletobjects/v1";
const keyFilePath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const credentials = JSON.parse(fs.readFileSync(keyFilePath, "utf8"));

export async function ensureClassExists() {
  const httpClient = new GoogleAuth({
    credentials,
    scopes: "https://www.googleapis.com/auth/wallet_object.issuer",
  });

  try {
    await httpClient.request({
      url: `${baseUrl}/genericClass/${classId}`,
      method: "GET",
    });
    console.log("✅ Class already exists:", classId);
  } catch (err) {
    if (err.response && err.response.status === 404) {
      console.log("ℹ️ Class not found, creating...");

      // const genericClass = {
      //   id: classId,
      //   issuerName: "Arnab Wallet",
      //   localizedIssuerName: {
      //     defaultValue: { language: "en-US", value: "Arnab Wallet" },
      //   },
      //   reviewStatus: "UNDER_REVIEW",
      //   hexBackgroundColor: "#f44242ff",
      //   heroImage: {
      //     sourceUri: {
      //       uri: "https://developers.google.com/wallet/images/hero.png",
      //     },
      //   },
      //   logo: {
      //     sourceUri: {
      //       uri: "https://developers.google.com/wallet/images/logo.png",
      //     },
      //   },
      //   textModulesData: [
      //     {
      //       id: "welcome",
      //       header: "Welcome to Wallet!",
      //       body: "This is your first test pass.",
      //     },
      //   ],
      // };

      const genericClass = {
        id: classId,
        classTemplateInfo: {
          cardTemplateOverride: {
            cardRowTemplateInfos: [
              {
                twoItems: {
                  startItem: {
                    firstValue: {
                      fields: [
                        {
                          fieldPath: "object.textModulesData['pickup_date']",
                        },
                      ],
                    },
                  },
                  endItem: {
                    firstValue: {
                      fields: [
                        {
                          fieldPath: "object.textModulesData['drop_date']",
                        },
                      ],
                    },
                  },
                },
              },
              {
                twoItems: {
                  startItem: {
                    firstValue: {
                      fields: [
                        {
                          fieldPath:
                            "object.textModulesData['pickup_location']",
                        },
                      ],
                    },
                  },
                  endItem: {
                    firstValue: {
                      fields: [
                        {
                          fieldPath: "object.textModulesData['drop_location']",
                        },
                      ],
                    },
                  },
                },
              },
            ],
          },
        },
      };

      const response = await httpClient.request({
        url: `${baseUrl}/genericClass`,
        method: "POST",
        data: genericClass,
      });
      console.log("✅ Class created:", response.data.id);
    } else {
      console.error("❌ Error checking class:", err);
    }
  }

  return classId;
}
