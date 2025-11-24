// generic_pass.js
import fs from "fs";
import jwt from "jsonwebtoken";
import { GoogleAuth } from "google-auth-library";
import fetch from "node-fetch";
import { ensureClassExists } from "./generic_class.js";

const issuerId = "3388000000023036933";
const classSuffix = "my_demo_class4";
const keyFilePath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const credentials = JSON.parse(fs.readFileSync(keyFilePath, "utf8"));
const baseUrl = "https://walletobjects.googleapis.com/walletobjects/v1";

export async function generateWalletPass() {
  const classId = await ensureClassExists();
  const objectId = `${issuerId}.booking2`;

  const auth = new GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/wallet_object.issuer"],
  });

  const client = await auth.getClient();

  const rawToken = await client.getAccessToken();
  const actualToken = rawToken.token || rawToken;
  
  console.log(actualToken);
  
  let flag = false;

  try {
    const res = await fetch(
      `https://walletobjects.googleapis.com/walletobjects/v1/genericObject/${objectId}`,
      {
        headers: { Authorization: `Bearer ${actualToken}` },
      }
    );

    if (res.status === 200) {
      console.log("Object already exists — skipping creation");
      flag = true;
    }

    if (res.status === 404) {
      console.log("Object does not exist — creating new object");
      flag = false;
    }
  } catch (e) {
    console.error("Error checking object:", e);
  }

  // Create Generic Object
  if (!flag) {
    const objectPayload = {
      id: objectId,
      classId,
      logo: {
        sourceUri: {
          uri: "https://static.stocktitan.net/company-logo/car-lg.webp",
        },
        contentDescription: {
          defaultValue: {
            language: "en-US",
            value: "LOGO_IMAGE_DESCRIPTION",
          },
        },
      },
      cardTitle: {
        defaultValue: {
          language: "en-US",
          value: "AVIS Car Pass",
        },
      },
      subheader: {
        defaultValue: {
          language: "en-US",
          value: "Rider",
        },
      },
      header: {
        defaultValue: {
          language: "en-US",
          value: "Kendrick Lamar",
        },
      },
      textModulesData: [
        {
          id: "pickup_date",
          header: "Pickup Date",
          body: "28/11/25",
        },
        {
          id: "drop_date",
          header: "Drop Date",
          body: "03/12/25",
        },
        {
          id: "pickup_location",
          header: "Pickup Location",
          body: "Koramangala",
        },
        {
          id: "drop_location",
          header: "Drop Location",
          body: "JP Nagar",
        },
      ],
      barcode: {
        type: "QR_CODE",
        value: "BARCODE_VALUE",
      },
      hexBackgroundColor: "#870000",
      heroImage: {
        sourceUri: {
          uri: "https://res.cloudinary.com/dhyw5pljz/image/upload/v1763722694/AvisRentaCar_1_eydll9.jpg",
        },
        contentDescription: {
          defaultValue: {
            language: "en-US",
            value: "HERO_IMAGE_DESCRIPTION",
          },
        },
      },
    };

    const res = await fetch(`${baseUrl}/genericObject`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${actualToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(objectPayload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Error creating object: ${errText}`);
    }
  }

  // Sign JWT
  const claims = {
    iss: credentials.client_email,
    aud: "google",
    typ: "savetowallet",
    origins: ["http://192.168.1.100:8081"], // React Native dev server IP
    payload: {
      genericObjects: [{ id: objectId }],
    },
  };

  const token = jwt.sign(claims, credentials.private_key, {
    algorithm: "RS256",
  });
  console.log("✅ JWT generated");
  return token;
}
