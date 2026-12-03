package data
{
   public class BoneString
   {
      
      public static const SEP0:String = "#";
      
      public static const SEP1:String = "|";
      
      public static const SEP2:String = "_";
      
      public static const FLAG:String = "$";
      
      protected var _str:String;
      
      protected var _secA:String;
      
      protected var _secB:String;
      
      protected var _secD:String;
      
      protected var _poseData:PoseData;
      
      protected var _clothes:Array;
      
      public function BoneString(param1:String)
      {
         super();
         this._str = param1;
         this.parse();
      }
      
      public function parseClothe(param1:String) : void
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         if(param1 == null || param1 == "")
         {
            return;
         }
         var _loc2_:Array = param1.split(SEP2);
         if(_loc2_ != null && _loc2_.length > 0)
         {
            _loc3_ = int(_loc2_.length);
            _loc4_ = Math.floor(_loc3_ / 2) as int;
            this._clothes = new Array(_loc4_);
            _loc5_ = 0;
            _loc6_ = 0;
            while(_loc6_ < _loc4_ * 2)
            {
               this._clothes[_loc5_] = new ClothesData(_loc2_[_loc6_],_loc2_[_loc6_ + 1]);
               _loc5_++;
               _loc6_ += 2;
            }
         }
      }
      
      private function parse() : Boolean
      {
         if(this._str == null || this._str == "")
         {
            return false;
         }
         if(this._str.charAt(0) != "B" || this._str.charAt(1) != "1")
         {
            return false;
         }
         var _loc1_:Array = this._str.split(SEP0);
         if(_loc1_ == null || _loc1_.length < 5)
         {
            return false;
         }
         this._secA = _loc1_[1];
         this._secB = _loc1_[2];
         this._poseData = new PoseData(_loc1_[3]);
         this.parseClothe(this._poseData.leftString);
         this._secD = _loc1_[4];
         if(this._secA != null && this._secA != "")
         {
            this._poseData.sexType = this._secA.charAt(0) == "0" ? true : false;
         }
         return true;
      }
      
      public function get sexType() : Boolean
      {
         if(this._poseData != null)
         {
            return this._poseData.sexType;
         }
         return true;
      }
      
      public function get poseData() : PoseData
      {
         return this._poseData;
      }
      
      public function get clothes() : Array
      {
         if(this._clothes == null)
         {
            this._clothes = new Array();
         }
         return this._clothes;
      }
      
      public function get faceItems() : Array
      {
         if(this._secD == null || this._secD == "")
         {
            return new Array();
         }
         return this._secD.split(SEP1);
      }
   }
}

