import { Document, Page, Text, View } from '@react-pdf/renderer';

export const renderReconPDF = (data: string) => {
  const notes = data.replace(/",|{|}|&/g, '"\n');
  const notesClean = notes.replace(/"/g, '');
  return (
    <Document>
      <Page
        size='A4'
        style={{
          display: 'flex',
          paddingVertical: 25,
          paddingHorizontal: 30,
        }}
      >
        <View>
          <Text style={{ fontSize: 9 }}>{notesClean}</Text>
        </View>
      </Page>
    </Document>
  );
};
