package data
{
   import dressUp.DressUpModel;
   import flash.display.Sprite;
   
   public class ClothesData
   {
      
      public var clothesID:String;
      
      public var originalType:String;
      
      public var clothesType:String;
      
      public var content:Sprite;
      
      private var clothesList:Array;
      
      public function ClothesData(param1:String, param2:String)
      {
         super();
         this.clothesID = param1;
         this.clothesType = param2;
         this.originalType = param2;
         this.content = null;
      }
      
      public function parse(param1:String) : void
      {
         var _loc2_:Array = param1.split(BoneString.SEP2);
         this.clothesID = _loc2_[0];
         this.originalType = _loc2_[1];
         this.clothesType = this.mappingType(this.originalType);
      }
      
      public function mappingType(param1:String) : String
      {
         if(param1 == "3" || param1 == "4")
         {
            return DressUpModel.CLOTHES_DOWN;
         }
         return param1;
      }
      
      public function equals(param1:ClothesData) : Boolean
      {
         if(param1 == null)
         {
            return false;
         }
         return this.clothesID == param1.clothesID && this.originalType == param1.originalType ? true : false;
      }
      
      public function get ClothesList() : Array
      {
         if(!this.clothesList)
         {
            this.clothesList = [];
         }
         return this.clothesList;
      }
      
      public function toString() : String
      {
         return this.clothesID + BoneString.SEP2 + this.originalType;
      }
   }
}

