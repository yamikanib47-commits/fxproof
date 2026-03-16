import './globals.css'

export const metadata = {
  title: 'FXProof',
  description: "Africa's verified forex accountability platform",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#18102B' }}>
        {children}
      </body>
    </html>
  )
}